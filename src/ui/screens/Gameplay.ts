import type { LockProgress, Mode, PlayerId, Question } from '../../game/types';
import { STRINGS } from '../../content/strings.en';
import { markChoice, paintHint } from '../cards/paint';
import { mountQuestion } from '../cards/render';
import { h } from '../h';

const GLYPH: Record<string, string> = {
  chain: '⛓',
  topBolt: '━',
  bottomBolt: '━',
  shape: '★',
  knob: '●',
};

export interface GameplayHandlers {
  onChoice: (player: PlayerId, index: number, value: number | string) => void;
  onLetter: (letter: string) => void;
  onPiece: (pieceId: string) => void;
  onSubmit: () => void;
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onReplay: () => void;
  onTeam: () => void;
}

export class GameplayView {
  readonly root: HTMLElement;
  readonly subs: HTMLElement;
  private readonly lanes: HTMLElement;
  private readonly rae: HTMLElement;
  private readonly dad: HTMLElement;
  private readonly ribbon: HTMLElement;
  private readonly banner: HTMLElement;
  private readonly team: HTMLElement;
  private readonly teamSegs: HTMLElement;
  private lastSub: { text: string; speaker?: string } = { text: '' };
  private readonly hintState: Record<PlayerId, { step: 0 | 1 | 2 | 3; shimmer: boolean }> = {
    rae: { step: 0, shimmer: false },
    brandon: { step: 0, shimmer: false },
  };

  constructor(private readonly handlers: GameplayHandlers) {
    this.root = h('div', { id: 'gameplay' });
    this.ribbon = h('div', { class: 'ribbon', 'aria-label': 'Door locks' });
    this.subs = h('div', { class: 'subs', 'aria-live': 'polite' });
    this.banner = h('div', { class: 'turn-banner hidden' });
    this.lanes = h('div', { class: 'lanes' });
    this.rae = h('div', { class: 'lane lane-rae' });
    this.dad = h('div', { class: 'lane lane-brandon' });
    this.lanes.append(this.rae, this.dad);
    this.team = h('div', { class: 'team-wrap hidden' });
    const ring = h('button', {
      class: 'team-ring',
      type: 'button',
      text: STRINGS.teamTitle,
      'aria-label': STRINGS.teamHelp,
    });
    ring.addEventListener('click', handlers.onTeam);
    this.teamSegs = h('div', { class: 'segments' });
    const stack = h('div');
    stack.style.textAlign = 'center';
    stack.append(ring, this.teamSegs, h('p', { text: STRINGS.teamHelp }));
    this.team.append(stack);
    this.root.append(this.ribbon, this.subs, this.banner, this.lanes, this.team);
  }

  setMode(mode: Mode): void {
    document.body.classList.toggle('mode-turns', mode === 'turns');
    document.body.classList.toggle('mode-solo', mode === 'solo');
    document.body.classList.toggle('mode-together', mode === 'together');
  }

  setRibbon(locks: LockProgress[], index: number): void {
    this.ribbon.replaceChildren();
    locks.forEach((lock, i) => {
      const cell = h('div', {
        class: `lock-pip${i === index ? ' current' : ''}${lock.open ? ' open' : ''}`,
      });
      cell.append(h('span', { class: 'glyph', text: GLYPH[lock.id] ?? '●' }));
      const slots = h('div', { class: 'slots' });
      for (let s = 0; s < lock.needed; s++) {
        const pip = h('i');
        const by = lock.sparkles[s]?.by;
        if (by) pip.classList.add(by);
        slots.append(pip);
      }
      cell.append(slots);
      this.ribbon.append(cell);
    });
  }

  setSubtitle(text: string, speaker?: string): void {
    this.lastSub = { text, speaker };
    const norm = (value: string | null) =>
      (value ?? '').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
    const needle = norm(text);
    const prompts = [...this.root.querySelectorAll('.prompt, .sum')].map((node) =>
      norm(node.textContent),
    );
    const duplicate = speaker !== 'steffi' && prompts.includes(needle);
    this.subs.textContent = duplicate ? '' : text;
    this.subs.classList.toggle('is-empty', duplicate || text.length === 0);
  }

  showCard(player: PlayerId, question: Question | null, entry = ''): void {
    const lane = player === 'rae' ? this.rae : this.dad;
    if (!entry) this.hintState[player] = { step: 0, shimmer: false };
    lane.classList.toggle('is-waiting', !question);
    lane.replaceChildren();
    if (!question) {
      lane.append(
        h('p', {
          class: 'waiting',
          text: player === 'rae' ? STRINGS.raeWaiting : STRINGS.daddyWaiting,
        }),
      );
      return;
    }
    const card = mountQuestion(player, question, entry, this.handlers);
    lane.append(card);
    const hint = this.hintState[player];
    if (hint.step > 0 || hint.shimmer) paintHint(card, hint.step, hint.shimmer);
    this.setSubtitle(this.lastSub.text, this.lastSub.speaker);
  }

  setEntry(entry: string): void {
    const slots = this.dad.querySelectorAll('.digit');
    const shown = entry.padEnd(2, ' ').slice(0, 2);
    const caret = entry.length >= 2 ? 1 : entry.length;
    slots.forEach((slot, i) => {
      slot.textContent = shown[i]?.trim() ? shown[i]! : '';
      slot.classList.toggle('is-active', i === caret);
    });
  }

  wobble(player: PlayerId): void {
    const card = (player === 'rae' ? this.rae : this.dad).querySelector('.card');
    if (!card) return;
    card.classList.remove('wobble');
    void (card as HTMLElement).offsetWidth;
    card.classList.add('wobble');
  }

  tried(player: PlayerId, index: number): void {
    const card = (player === 'rae' ? this.rae : this.dad).querySelector('.card');
    if (card) markChoice(card as HTMLElement, index);
  }

  hint(player: PlayerId, step: 0 | 1 | 2 | 3, shimmer = false): void {
    this.hintState[player] = { step, shimmer };
    const card = (player === 'rae' ? this.rae : this.dad).querySelector('.card');
    if (card) paintHint(card as HTMLElement, step, shimmer);
  }

  origin(player: PlayerId): { x: number; y: number } {
    const lane = player === 'rae' ? this.rae : this.dad;
    const card = lane.querySelector('.card') ?? lane;
    const r = card.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  setBanner(text: string | null): void {
    this.banner.textContent = text ?? '';
    this.banner.classList.toggle('hidden', !text);
  }

  showTeam(value: number, needed: number): void {
    this.team.classList.remove('hidden');
    this.lanes.classList.add('hidden');
    this.teamSegs.replaceChildren();
    for (let i = 0; i < needed; i++) {
      const pip = h('i');
      if (i < value) pip.classList.add('on');
      this.teamSegs.append(pip);
    }
  }

  hideTeam(): void {
    this.team.classList.add('hidden');
  }

  hideLanes(hidden: boolean): void {
    this.lanes.classList.toggle('hidden', hidden);
  }
}
