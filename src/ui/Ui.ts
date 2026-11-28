import type { LockProgress, Mode, PlayerId, Question } from '../game/types';
import type { StateName } from '../app/fsm';
import { h } from './h';
import { GameplayView, type GameplayHandlers } from './screens/Gameplay';
import { createCelebration } from './screens/Celebration';
import { createIntro } from './screens/Intro';
import { createLoading } from './screens/Loading';
import { createNight } from './screens/Goodnight';
import { createPause } from './screens/Pause';
import { createBook } from './screens/StickerBook';
import { createStickers } from './screens/Stickers';
import { createTitle } from './screens/Title';
import { createWho } from './screens/WhoPlays';

export interface UiHandlers extends GameplayHandlers {
  onPlay: () => void;
  onFresh: () => void;
  onBook: () => void;
  onCloseBook: () => void;
  onGo: (mode: Mode) => void;
  onSkip: () => void;
  onPause: () => void;
  onKeep: () => void;
  onMute: () => void;
  /** Toggles background music and returns the new state. */
  onMusic: () => boolean;
  musicOn: boolean;
  onAgain: () => void;
  onDone: () => void;
  onCelebrateSkip: () => void;
}

export class Ui {
  readonly canvas: HTMLCanvasElement;
  readonly fx: HTMLElement;
  readonly play: GameplayView;
  private readonly screens: Record<string, HTMLElement>;
  private readonly title: ReturnType<typeof createTitle>;
  private readonly stickers: ReturnType<typeof createStickers>;
  private readonly pause: HTMLElement;

  constructor(root: HTMLElement, handlers: UiHandlers, initialMode: Mode) {
    const wrap = h('div', { id: 'view-wrap' });
    wrap.tabIndex = -1;
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'view';
    wrap.append(this.canvas);
    const ui = h('div', { id: 'ui' });
    this.fx = h('div', { id: 'fx' });
    this.play = new GameplayView(handlers);
    this.play.setMode(initialMode);
    this.title = createTitle(handlers);
    const loading = createLoading();
    const who = createWho(handlers, initialMode);
    const intro = createIntro(handlers.onSkip);
    this.pause = createPause(handlers.onKeep);
    const celebration = createCelebration(handlers.onCelebrateSkip);
    this.stickers = createStickers(handlers);
    const book = createBook(handlers.onCloseBook);
    const night = createNight();
    const pauseBtn = h('button', {
      class: 'hud-btn left',
      type: 'button',
      text: '⏸',
      'aria-label': 'Pause',
    });
    const muteBtn = h('button', {
      class: 'hud-btn right',
      type: 'button',
      text: '🔊',
      'aria-label': 'Sound',
    });
    const musicBtn = h('button', {
      class: handlers.musicOn ? 'hud-btn right second' : 'hud-btn right second off',
      type: 'button',
      text: '🎵',
      'aria-label': 'Music',
    });
    musicBtn.setAttribute('aria-pressed', String(handlers.musicOn));
    musicBtn.addEventListener('click', () => {
      const on = handlers.onMusic();
      musicBtn.classList.toggle('off', !on);
      musicBtn.setAttribute('aria-pressed', String(on));
    });
    pauseBtn.addEventListener('click', handlers.onPause);
    muteBtn.addEventListener('click', () => {
      muteBtn.textContent = muteBtn.textContent === '🔊' ? '🔇' : '🔊';
      handlers.onMute();
    });
    ui.append(
      loading,
      this.title.el,
      who,
      intro,
      this.play.root,
      pauseBtn,
      muteBtn,
      musicBtn,
      this.pause,
      celebration,
      this.stickers.el,
      book,
      night,
    );
    root.append(wrap, ui, this.fx);
    this.screens = {
      LOADING: loading,
      TITLE: this.title.el,
      WHO_PLAYS: who,
      INTRO: intro,
      CELEBRATION: celebration,
      STICKERS: this.stickers.el,
      STICKER_BOOK: book,
      GOODNIGHT: night,
    };
    this.show('LOADING');
  }

  setResume(on: boolean): void {
    this.title.setResume(on);
  }

  show(state: StateName): void {
    for (const el of Object.values(this.screens)) el.classList.add('hidden');
    const screen = this.screens[state];
    if (screen) screen.classList.remove('hidden');
    const playing =
      state === 'PLAYING' ||
      state === 'LOCK_OPENING' ||
      state === 'STEFFI_BEAT' ||
      state === 'TEAM_TURN' ||
      state === 'PAUSED';
    this.play.root.classList.toggle('hidden', !playing && state !== 'CELEBRATION');
    this.play.hideLanes(state !== 'PLAYING' && state !== 'PAUSED');
    if (state !== 'TEAM_TURN') this.play.hideTeam();
    this.pause.classList.toggle('hidden', state !== 'PAUSED');
    document.body.classList.toggle('shot-porthole', state === 'STEFFI_BEAT');
    document.body.classList.toggle('celebrating', state === 'CELEBRATION');
    if (state === 'CELEBRATION') this.screens.CELEBRATION?.classList.remove('hidden');
  }

  setMode(mode: Mode): void {
    this.play.setMode(mode);
  }

  setRibbon(locks: LockProgress[], index: number): void {
    this.play.setRibbon(locks, index);
  }

  showCard(player: PlayerId, question: Question | null, entry = ''): void {
    this.play.showCard(player, question, entry);
  }

  setBanner(text: string | null): void {
    this.play.setBanner(text);
  }

  setEntry(entry: string): void {
    this.play.setEntry(entry);
  }

  wobble(player: PlayerId): void {
    this.play.wobble(player);
  }

  tried(player: PlayerId, index: number): void {
    this.play.tried(player, index);
  }

  hint(player: PlayerId, step: 0 | 1 | 2 | 3, shimmer: boolean): void {
    this.play.hint(player, step, shimmer && step === 0);
  }

  subtitle(text: string, speaker?: string): void {
    this.play.setSubtitle(text, speaker);
  }

  team(value: number, needed: number): void {
    this.play.showTeam(value, needed);
    this.play.hideLanes(true);
  }

  sparkleTotal(n: number): void {
    this.stickers.setTotal(n);
  }

  awards(rae: { title: string }[], brandon: { title: string }[], total: number): void {
    this.stickers.setAwards(rae, brandon, total);
  }

  origin(player: PlayerId): { x: number; y: number } {
    return this.play.origin(player);
  }
}
