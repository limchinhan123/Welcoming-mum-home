export const MUSIC_CODES = [
  'KeyQ',
  'KeyW',
  'KeyE',
  'KeyT',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyF',
  'KeyG',
  'KeyZ',
  'KeyX',
  'KeyC',
  'KeyV',
  'KeyB',
  'Space',
] as const;

/** C D E G A, then the same an octave up, across the three rows. */
export const MUSIC_NOTE: Record<string, number> = {
  KeyQ: 0,
  KeyW: 1,
  KeyE: 2,
  KeyT: 3,
  KeyA: 4,
  KeyS: 5,
  KeyD: 6,
  KeyF: 7,
  KeyG: 8,
  KeyZ: 9,
  KeyX: 10,
  KeyC: 11,
  KeyV: 12,
  KeyB: 13,
  Space: 7,
};

export const CHOICE_CODES: Record<string, number> = {
  KeyJ: 0,
  KeyK: 1,
  KeyL: 2,
  Semicolon: 3,
};

const DIGIT_FROM_CODE: Record<string, string> = {
  Digit0: '0',
  Digit1: '1',
  Digit2: '2',
  Digit3: '3',
  Digit4: '4',
  Digit5: '5',
  Digit6: '6',
  Digit7: '7',
  Digit8: '8',
  Digit9: '9',
  Numpad0: '0',
  Numpad1: '1',
  Numpad2: '2',
  Numpad3: '3',
  Numpad4: '4',
  Numpad5: '5',
  Numpad6: '6',
  Numpad7: '7',
  Numpad8: '8',
  Numpad9: '9',
};

export function digitFromCode(code: string): string | null {
  return DIGIT_FROM_CODE[code] ?? null;
}

export function isBrandonCode(code: string): boolean {
  return (
    digitFromCode(code) !== null ||
    code === 'Enter' ||
    code === 'NumpadEnter' ||
    code === 'Backspace' ||
    code in CHOICE_CODES ||
    code === 'ArrowLeft' ||
    code === 'ArrowRight' ||
    code === 'KeyR' ||
    code === 'Escape'
  );
}

export function isMusicCode(code: string): boolean {
  return (MUSIC_CODES as readonly string[]).includes(code);
}

/** DECISION: R is Brandon's replay, not a xylophone key, so the two maps do not clash. */
export function shouldPreventDefault(ev: {
  code: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}): boolean {
  if (ev.ctrlKey || ev.metaKey) return false;
  return (
    ev.code === 'Space' ||
    ev.code === 'Backspace' ||
    ev.code === 'ArrowLeft' ||
    ev.code === 'ArrowRight' ||
    ev.code === 'ArrowUp' ||
    ev.code === 'ArrowDown' ||
    ev.code === 'Quote' ||
    ev.code === 'Slash' ||
    ev.code === 'F1'
  );
}
