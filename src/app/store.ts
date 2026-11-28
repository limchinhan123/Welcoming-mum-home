import { STRINGS, nudgeLine, praiseLine } from '../content/strings.en';
import { noteAnswer } from '../game/adaptive';
import { nextQuestion } from '../game/deck';
import { applyTypeKey, filledPrefix } from '../game/typing';
import { HintLadder } from '../game/hints';
import { mulberry32 } from '../game/rng';
import {
  advanceLock,
  createSession,
  currentLock,
  grantSparkle,
  teamSegments,
} from '../game/session';
import type {
  Length,
  LockId,
  Mode,
  PlayerId,
  Question,
  SaveFile,
  SessionState,
} from '../game/types';
import { Fsm, type FsmEvent, type StateName } from './fsm';

export type GameEvent =
  | { type: 'fsm'; state: StateName }
  | { type: 'cardPresented'; player: PlayerId; question: Question }
  | { type: 'answered'; player: PlayerId; correct: boolean; question: Question }
  | { type: 'hint'; player: PlayerId; step: 0 | 1 | 2 | 3; shimmer: boolean }
  | { type: 'nudge'; player: PlayerId; text: string }
  | { type: 'praise'; player: PlayerId; text: string }
  | { type: 'sparkleAdded'; by: PlayerId | 'team'; lockId: LockId; slot: number }
  | { type: 'jarred' }
  | { type: 'lockOpened'; lockId: LockId }
  | { type: 'teamMoment' }
  | { type: 'teamCharge'; value: number; needed: number }
  | { type: 'sessionComplete' }
  | { type: 'persist'; immediate: boolean }
  | { type: 'say'; text: string; speaker?: string }
  | { type: 'cardProgress'; player: PlayerId; entry: string };

type Listener = (event: GameEvent) => void;

export class Store {
  readonly fsm = new Fsm('BOOT');
  save: SaveFile;
  session: SessionState | null = null;
  rng: () => number;
  private readonly ladders: Record<PlayerId, HintLadder> = {
    rae: new HintLadder('rae'),
    brandon: new HintLadder('brandon'),
  };
  private readonly listeners = new Set<Listener>();
  private praiseSalt = 0;
  private typedLetters = 0;
  private placed: string[] = [];

  constructor(save: SaveFile, seed: number) {
    this.save = save;
    this.rng = mulberry32(seed >>> 0);
  }

  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(event: GameEvent): void {
    for (const fn of this.listeners) fn(event);
  }

  send(event: FsmEvent): void {
    const prev = this.fsm.state;
    this.fsm.send(event);
    if (this.fsm.state !== prev) this.emit({ type: 'fsm', state: this.fsm.state });
  }

  force(state: StateName): void {
    this.fsm.force(state);
    this.emit({ type: 'fsm', state: this.fsm.state });
  }

  boot(): void {
    this.send('ready');
  }

  finishLoading(): void {
    this.send('ready');
  }

  private adopt(session: SessionState): void {
    this.session = session;
    this.save.session = session;
  }

  confirmPlayers(mode: Mode, length: Length, skipIntro: boolean, seed: number): void {
    const session = createSession(mode, length, seed >>> 0);
    this.adopt(session);
    this.rng = mulberry32(session.seed);
    this.ladders.rae.reset();
    this.ladders.brandon.reset();
    this.send('confirmPlayers');
    this.emit({ type: 'persist', immediate: true });
    if (skipIntro) {
      this.send('introDone');
      this.presentNext();
    } else {
      this.emit({ type: 'say', text: STRINGS.intro, speaker: 'steffi' });
    }
  }

  finishIntro(): void {
    if (this.fsm.state !== 'INTRO') return;
    this.send('introDone');
    this.presentNext();
  }

  resume(seedFallback: number): void {
    if (!this.save.session) return;
    this.session = this.save.session;
    const seed = (this.session.seed + this.session.cardsServed * 997) >>> 0 || seedFallback;
    this.rng = mulberry32(seed);
    this.ladders.rae.reset();
    this.ladders.brandon.reset();
    this.send('resumeSession');
    const lock = currentLock(this.session);
    if (lock && lock.id === 'knob' && !lock.open && lock.sparkles.length >= lock.needed) {
      this.force('TEAM_TURN');
      this.emit({ type: 'teamMoment' });
      return;
    }
    if (lock?.open) this.adopt(advanceLock(this.session));
    const pending = this.session.lanes.rae.current || this.session.lanes.brandon.current;
    if (!pending) this.presentNext();
    else {
      if (this.session.lanes.rae.current) {
        this.emit({
          type: 'cardPresented',
          player: 'rae',
          question: this.session.lanes.rae.current,
        });
      }
      if (this.session.lanes.brandon.current) {
        this.emit({
          type: 'cardPresented',
          player: 'brandon',
          question: this.session.lanes.brandon.current,
        });
      }
    }
  }

  clearSession(): void {
    this.session = null;
    this.save.session = undefined;
    this.emit({ type: 'persist', immediate: true });
  }

  submitChoice(player: PlayerId, value: number | string): void {
    const q = this.session?.lanes[player].current;
    if (!q || q.input !== 'choice') return;
    this.resolve(player, value === q.answer);
  }

  submitEntry(player: PlayerId, raw: string): void {
    const q = this.session?.lanes[player].current;
    if (!q) return;
    if (q.input === 'confirm') {
      this.resolve(player, true);
      return;
    }
    if (q.input !== 'number') return;
    if (raw.trim().length === 0) return;
    const n = Number(raw);
    this.resolve(player, Number.isFinite(n) && n === q.answer);
  }

  /** Test hook and the hint-3 "tap the glowing one" path. */
  answerCorrect(player: PlayerId): void {
    if (this.fsm.state === 'TEAM_TURN') {
      this.chargeTeam(1);
      return;
    }
    if (!this.session?.lanes[player].current) return;
    this.resolve(player, true);
  }

  answerWrong(player: PlayerId): void {
    if (!this.session?.lanes[player].current) return;
    this.resolve(player, false);
  }

  pollHints(now = Date.now()): void {
    if (this.fsm.state !== 'PLAYING' || !this.session) return;
    for (const player of ['rae', 'brandon'] as const) {
      const pending = this.session.lanes[player].current;
      if (!pending) continue;
      if (pending.input === 'confirm' && pending.autoConfirmMs > 0) {
        const shown = this.session.lanes[player].shownAt;
        if (now - shown >= pending.autoConfirmMs) {
          this.resolve(player, true, now);
          continue;
        }
      }
      const snap = this.ladders[player].poll(now);
      this.session.lanes[player].hintStep = snap.step;
      this.session.lanes[player].attempts = this.ladders[player].attempts;
      if (snap.changed) this.emit({ type: 'hint', player, step: snap.step, shimmer: snap.shimmer });
    }
  }

  finishLockAnim(): void {
    if (this.fsm.state !== 'LOCK_OPENING') return;
    this.send('lockDone');
    const index = (this.session?.lockIndex ?? 0) % STRINGS.steffi.length;
    this.emit({ type: 'say', text: STRINGS.steffi[index] ?? STRINGS.steffi[0], speaker: 'steffi' });
  }

  finishBeat(): void {
    if (this.fsm.state !== 'STEFFI_BEAT' || !this.session) return;
    this.send('beatDone');
    this.adopt(advanceLock(this.session));
    this.emit({ type: 'persist', immediate: true });
    this.presentNext();
  }

  chargeTeam(n = 1): void {
    if (this.fsm.state !== 'TEAM_TURN' || !this.session) return;
    const needed = teamSegments(this.session.mode);
    this.session.teamCharge = Math.min(needed, this.session.teamCharge + n);
    this.emit({ type: 'teamCharge', value: this.session.teamCharge, needed });
    if (this.session.teamCharge < needed) return;
    const lock = currentLock(this.session);
    if (lock && !lock.open) {
      lock.open = true;
      this.emit({ type: 'lockOpened', lockId: lock.id });
      this.emit({ type: 'say', text: STRINGS.locks.knob, speaker: 'narrator' });
      this.emit({ type: 'persist', immediate: true });
    }
    this.send('teamDone');
    this.emit({ type: 'sessionComplete' });
  }

  finishCelebration(): void {
    if (this.fsm.state !== 'CELEBRATION') return;
    this.send('celebrateDone');
  }

  playAgain(seed: number): void {
    this.clearSession();
    this.rng = mulberry32(seed >>> 0);
    this.send('playAgain');
  }

  allDone(): void {
    this.clearSession();
    this.send('allDone');
    this.emit({ type: 'say', text: STRINGS.night, speaker: 'narrator' });
  }

  finishNight(): void {
    if (this.fsm.state !== 'GOODNIGHT') return;
    this.send('nightDone');
  }

  private presentNext(now = Date.now()): void {
    const session = this.session;
    if (!session || this.fsm.state !== 'PLAYING') return;
    if (session.lanes.rae.current || session.lanes.brandon.current) return;
    if (session.mode === 'solo') {
      this.present('rae', now);
      return;
    }
    if (session.mode === 'turns') {
      const pattern: PlayerId[] = ['rae', 'rae', 'brandon', 'rae', 'brandon'];
      const who = pattern[session.cardsServed % pattern.length]!;
      this.present(who, now);
      return;
    }
    this.present(session.serve, now);
  }

  private present(player: PlayerId, now: number): void {
    const session = this.session;
    if (!session) return;
    const question = nextQuestion(this.save, player, this.rng);
    if (question.id === 'intro-brandon') this.save.tutorials.brandonIntro = true;
    if (player === 'rae' && question.type === 'count') this.save.tutorials.firstCount = true;
    const lane = session.lanes[player];
    lane.current = question;
    lane.hintStep = 0;
    lane.attempts = 0;
    lane.shownAt = now;
    this.ladders[player].reset(now);
    if (player === 'rae') {
      this.typedLetters = 0;
      this.placed = [];
    }
    session.cardsServed += 1;
    if (player === 'rae') session.round += 1;
    session.keyboardOwner = question.input === 'type' ? 'rae' : 'brandon';
    this.save.history.recentHashes.push(question.id);
    this.save.history.recentHashes = this.save.history.recentHashes.slice(-200);
    if (question.visual.kind === 'objects') {
      this.save.history.recentTargets.push(question.visual.item);
    } else if (question.input === 'type') {
      this.save.history.recentTargets.push(question.target);
    }
    this.save.history.recentTargets = this.save.history.recentTargets.slice(-48);
    this.emit({ type: 'cardPresented', player, question });
    this.emit({
      type: 'say',
      text: question.prompt.say,
      speaker: question.prompt.speaker ?? 'narrator',
    });
    this.emit({ type: 'persist', immediate: false });
  }

  private resolve(player: PlayerId, correct: boolean, now = Date.now()): void {
    const session = this.session;
    if (!session || this.fsm.state !== 'PLAYING') return;
    const lane = session.lanes[player];
    const question = lane.current;
    if (!question) return;

    if (!correct) {
      lane.attempts += 1;
      const snap = this.ladders[player].wrong(now);
      lane.hintStep = snap.step;
      lane.attempts = snap.attempts;
      session.streak[player] = 0;
      session.stats.hintsUsedTotal = Math.max(session.stats.hintsUsedTotal, snap.step);
      this.emit({ type: 'answered', player, correct: false, question });
      this.emit({ type: 'nudge', player, text: nudgeLine(snap.attempts) });
      this.emit({ type: 'say', text: nudgeLine(snap.attempts), speaker: 'narrator' });
      if (snap.changed) this.emit({ type: 'hint', player, step: snap.step, shimmer: snap.shimmer });
      if (snap.step >= 3) {
        this.finish(player, question, now);
        return;
      }
      this.emit({ type: 'persist', immediate: false });
      return;
    }

    this.finish(player, question, now);
  }

  submitLetter(player: PlayerId, key: string): void {
    const question = this.session?.lanes[player].current;
    if (!question || question.input !== 'type' || this.fsm.state !== 'PLAYING') return;
    const result = applyTypeKey(question.target, this.typedLetters, key);
    if (!result.accepted) {
      this.resolve(player, false);
      return;
    }
    this.typedLetters = result.typedLetters;
    this.ladders[player].activity();
    if (result.done) {
      this.resolve(player, true);
      return;
    }
    this.emit({
      type: 'cardProgress',
      player,
      entry: filledPrefix(question.target, this.typedLetters),
    });
  }

  placePiece(player: PlayerId, pieceId: string): void {
    const question = this.session?.lanes[player].current;
    if (!question || question.input !== 'drag' || this.fsm.state !== 'PLAYING') return;
    if (this.placed.includes(pieceId)) return;
    const fits = Object.values(question.solution).includes(pieceId);
    if (!fits) {
      this.resolve(player, false);
      return;
    }
    this.placed.push(pieceId);
    this.ladders[player].activity();
    if (this.placed.length >= Object.keys(question.solution).length) {
      this.resolve(player, true);
      return;
    }
    this.emit({ type: 'cardProgress', player, entry: this.placed.join(',') });
  }

  private finish(player: PlayerId, question: Question, now: number): void {
    const session = this.session;
    if (!session) return;
    const lane = session.lanes[player];
    const scoring = question.input !== 'confirm' || question.type === 'b_dare';
    lane.current = undefined;
    lane.hintStep = 0;
    lane.attempts = 0;
    session.streak[player] += 1;
    this.praiseSalt += 1;
    this.save.history.answers.push({
      questionId: question.id,
      skill: question.skill,
      level: question.level,
      player,
      attempts: this.ladders[player].attempts,
      hintsUsed: this.ladders[player].step,
      firstTry: this.ladders[player].attempts === 0,
      ms: Math.max(0, now - lane.shownAt),
      at: now,
    });
    this.save.history.answers = this.save.history.answers.slice(-300);
    const record = this.save.history.answers[this.save.history.answers.length - 1]!;
    noteAnswer(this.save, session, question, record.firstTry, record.hintsUsed, record.ms);
    if (question.type === 'b_dare') session.stats.daresDone += 1;
    const skillCount = session.stats.correctBySkill[question.skill] ?? 0;
    session.stats.correctBySkill[question.skill] = skillCount + 1;
    this.emit({ type: 'answered', player, correct: true, question });
    const praise = praiseLine(player, this.praiseSalt);
    this.emit({ type: 'praise', player, text: praise });
    this.emit({ type: 'say', text: praise, speaker: 'narrator' });

    if (session.mode === 'together') {
      session.serve = player === 'rae' ? 'brandon' : 'rae';
    }

    if (scoring) {
      const result = grantSparkle(session, player, now);
      this.adopt(result.session);
      const lock = result.session.locks[result.session.lockIndex];
      if (result.toJar) {
        this.emit({ type: 'jarred' });
      } else if (result.accepted && lock) {
        this.emit({ type: 'sparkleAdded', by: player, lockId: lock.id, slot: result.slot });
      }
      if (result.openedLockId) {
        this.emit({ type: 'lockOpened', lockId: result.openedLockId });
        this.emit({
          type: 'say',
          text: STRINGS.locks[result.openedLockId],
          speaker: 'narrator',
        });
        this.send('lockReady');
        this.emit({ type: 'persist', immediate: true });
        return;
      }
      if (result.teamTurn) {
        this.send('teamTurn');
        this.emit({ type: 'teamMoment' });
        this.emit({ type: 'say', text: STRINGS.teamTitle, speaker: 'narrator' });
        this.emit({ type: 'persist', immediate: true });
        return;
      }
    }

    this.emit({ type: 'persist', immediate: false });
    this.presentNext(now);
  }
}
