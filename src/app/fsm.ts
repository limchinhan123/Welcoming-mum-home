export type StateName =
  | 'BOOT'
  | 'LOADING'
  | 'TITLE'
  | 'WHO_PLAYS'
  | 'INTRO'
  | 'PLAYING'
  | 'PAUSED'
  | 'LOCK_OPENING'
  | 'STEFFI_BEAT'
  | 'TEAM_TURN'
  | 'CELEBRATION'
  | 'STICKERS'
  | 'STICKER_BOOK'
  | 'GOODNIGHT';

export type FsmEvent =
  | 'ready'
  | 'play'
  | 'confirmPlayers'
  | 'introDone'
  | 'pause'
  | 'resume'
  | 'lockReady'
  | 'lockDone'
  | 'beatDone'
  | 'teamTurn'
  | 'teamDone'
  | 'celebrateDone'
  | 'playAgain'
  | 'allDone'
  | 'nightDone'
  | 'openStickers'
  | 'closeStickers'
  | 'resumeSession';

const TABLE: Record<StateName, Partial<Record<FsmEvent, StateName>>> = {
  BOOT: { ready: 'LOADING' },
  LOADING: { ready: 'TITLE' },
  TITLE: { play: 'WHO_PLAYS', resumeSession: 'PLAYING', openStickers: 'STICKER_BOOK' },
  WHO_PLAYS: { confirmPlayers: 'INTRO' },
  INTRO: { introDone: 'PLAYING' },
  PLAYING: { pause: 'PAUSED', lockReady: 'LOCK_OPENING', teamTurn: 'TEAM_TURN' },
  PAUSED: { resume: 'PLAYING' },
  LOCK_OPENING: { lockDone: 'STEFFI_BEAT' },
  STEFFI_BEAT: { beatDone: 'PLAYING' },
  TEAM_TURN: { teamDone: 'CELEBRATION' },
  CELEBRATION: { celebrateDone: 'STICKERS' },
  STICKERS: { playAgain: 'WHO_PLAYS', allDone: 'GOODNIGHT' },
  STICKER_BOOK: { closeStickers: 'TITLE' },
  GOODNIGHT: { nightDone: 'TITLE' },
};

export class Fsm {
  state: StateName;

  constructor(state: StateName = 'BOOT') {
    this.state = state;
  }

  send(event: FsmEvent): StateName {
    const next = TABLE[this.state][event];
    if (next) this.state = next;
    return this.state;
  }

  /** Test / debug jump. Only used by window.__game.skipTo. */
  force(state: StateName): void {
    this.state = state;
  }
}
