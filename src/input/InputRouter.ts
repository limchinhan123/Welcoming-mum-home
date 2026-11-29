import type { PlayerId } from '../game/types';
import {
  CHOICE_CODES,
  digitFromCode,
  isBrandonCode,
  isMusicCode,
  shouldPreventDefault,
} from './keymap';

export interface InputIntent {
  player: PlayerId;
  kind:
    | 'choose'
    | 'digit'
    | 'backspace'
    | 'submit'
    | 'letter'
    | 'drag'
    | 'replay'
    | 'highfive'
    | 'fun'
    | 'pause';
  value?: string | number;
  t: number;
}

export interface KeyEvent {
  type: 'keydown' | 'keyup';
  code: string;
  key: string;
  repeat?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  t: number;
}

export interface Routed {
  intent: InputIntent | null;
  prevent: boolean;
  blocked?: 'repeat' | 'burst' | 'chord' | 'debounce' | 'calm';
  museWiggle?: boolean;
  clearEntry?: boolean;
}

const BURST_WINDOW = 700;
const BURST_COUNT = 6;
const CALM_MS = 800;
const CHOICE_DEBOUNCE = 150;
/** A key still "held" after this long lost its keyup (focus change, Mac screenshot shortcut). */
const HELD_STALE_MS = 1500;
const MODIFIER_CODES = /^(Meta|Control|Alt|Shift)(Left|Right)$|^CapsLock$|^OS(Left|Right)$/;

/**
 * DOM events → guards → intents. Unit-tested with synthetic events.
 * Burst: 6 Brandon-keyset keydowns inside 700ms clear his entry and pause input
 * until 800ms of calm. Chord: 3 or more keys held are ignored until all release.
 * Key repeat is always ignored. Choice keys debounce at 150ms.
 */
export class InputRouter {
  keyboardOwner: PlayerId = 'brandon';
  /** When true, music keys are also Rae taps (the App reads kind 'fun'). */
  teamTurn = false;
  private held = new Map<string, number>();
  private brandonTimes: number[] = [];
  private calmUntil = 0;
  private lastChoiceAt = -Infinity;

  setOwner(player: PlayerId): void {
    this.keyboardOwner = player;
  }

  /** Forget held keys, e.g. when the tab loses focus and their keyups never arrive. */
  releaseAll(): void {
    this.held.clear();
  }

  handleKey(ev: KeyEvent): Routed {
    const prevent = shouldPreventDefault(ev);
    if (MODIFIER_CODES.test(ev.code)) {
      // Modifiers never count toward a chord, and a lost Cmd keyup must not jam the keyboard.
      this.held.delete(ev.code);
      return { intent: null, prevent };
    }
    if (ev.repeat) return { intent: null, prevent, blocked: 'repeat' };

    if (ev.type === 'keyup') {
      this.held.delete(ev.code);
      if (ev.code === 'Enter' || ev.code === 'NumpadEnter') {
        return {
          intent: { player: 'brandon', kind: 'submit', value: 'up', t: ev.t },
          prevent,
        };
      }
      return { intent: null, prevent };
    }

    for (const [code, at] of this.held) {
      if (ev.t - at > HELD_STALE_MS) this.held.delete(code);
    }
    // Cmd/Ctrl combos drop their keyups on macOS, so they are never remembered as held.
    if (!ev.metaKey && !ev.ctrlKey) this.held.set(ev.code, ev.t);
    if (this.held.size >= 3) {
      return { intent: null, prevent, blocked: 'chord' };
    }

    const brandonKey = isBrandonCode(ev.code);
    if (brandonKey) {
      this.brandonTimes = this.brandonTimes.filter((t) => ev.t - t <= BURST_WINDOW);
      this.brandonTimes.push(ev.t);
      if (this.brandonTimes.length >= BURST_COUNT) {
        this.brandonTimes = [];
        this.calmUntil = ev.t + CALM_MS;
        return { intent: null, prevent, blocked: 'burst', museWiggle: true, clearEntry: true };
      }
      if (ev.t < this.calmUntil) {
        return { intent: null, prevent, blocked: 'calm', clearEntry: true };
      }
    }

    if (isMusicCode(ev.code) && this.keyboardOwner !== 'rae') {
      return {
        intent: { player: 'rae', kind: 'fun', value: ev.code, t: ev.t },
        prevent,
      };
    }

    if (this.keyboardOwner === 'rae') {
      return { ...this.routeRae(ev), prevent };
    }
    return { ...this.routeBrandon(ev), prevent };
  }

  private routeRae(ev: KeyEvent): Omit<Routed, 'prevent'> {
    if (ev.code === 'Enter' || ev.code === 'NumpadEnter') {
      return { intent: { player: 'brandon', kind: 'submit', value: 'down', t: ev.t } };
    }
    if (isBrandonCode(ev.code) && !digitFromCode(ev.code) && ev.code !== 'Backspace') {
      return { intent: null };
    }
    // ev.key is "Process"/"Unidentified" under a Chinese/Japanese IME, so fall back to the physical key.
    const fromKey = ev.key.length === 1 ? ev.key.toLowerCase() : '';
    const letter = /^[a-z]$/.test(fromKey)
      ? fromKey
      : ev.code.startsWith('Key')
        ? ev.code.slice(3).toLowerCase()
        : '';
    if (/^[a-z]$/.test(letter) && ev.code.startsWith('Key')) {
      return { intent: { player: 'rae', kind: 'letter', value: letter, t: ev.t } };
    }
    const digit = digitFromCode(ev.code);
    if (digit) return { intent: { player: 'rae', kind: 'digit', value: digit, t: ev.t } };
    if (ev.code === 'Backspace') return { intent: { player: 'rae', kind: 'backspace', t: ev.t } };
    return { intent: null };
  }

  private routeBrandon(ev: KeyEvent): Omit<Routed, 'prevent'> {
    const digit = digitFromCode(ev.code);
    if (digit) return { intent: { player: 'brandon', kind: 'digit', value: digit, t: ev.t } };
    if (ev.code === 'Backspace')
      return { intent: { player: 'brandon', kind: 'backspace', t: ev.t } };
    if (ev.code === 'Enter' || ev.code === 'NumpadEnter') {
      return { intent: { player: 'brandon', kind: 'submit', value: 'down', t: ev.t } };
    }
    if (ev.code in CHOICE_CODES) {
      if (ev.t - this.lastChoiceAt < CHOICE_DEBOUNCE) {
        return { intent: null, blocked: 'debounce' };
      }
      this.lastChoiceAt = ev.t;
      return {
        intent: { player: 'brandon', kind: 'choose', value: CHOICE_CODES[ev.code], t: ev.t },
      };
    }
    if (ev.code === 'ArrowLeft') {
      return { intent: { player: 'brandon', kind: 'choose', value: 'prev', t: ev.t } };
    }
    if (ev.code === 'ArrowRight') {
      return { intent: { player: 'brandon', kind: 'choose', value: 'next', t: ev.t } };
    }
    if (ev.code === 'KeyR') return { intent: { player: 'brandon', kind: 'replay', t: ev.t } };
    if (ev.code === 'Escape') return { intent: { player: 'brandon', kind: 'pause', t: ev.t } };
    return { intent: null };
  }

  /** Pointer choice. Movement above 12px is a drag, not a tap. */
  pointerChoice(player: PlayerId, value: number, movementPx: number, t: number): Routed {
    if (movementPx > 12) return { intent: null, prevent: false };
    return { intent: { player, kind: 'choose', value, t }, prevent: false };
  }
}
