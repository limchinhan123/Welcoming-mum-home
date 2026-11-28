import type { Level } from './types';
import type { Rng } from './rng';
import { shuffle } from './generators/helpers';

const CONFUSABLE: Record<string, string> = {
  b: 'dpq',
  d: 'bpq',
  p: 'bdq',
  q: 'bdp',
  m: 'n',
  n: 'mu',
  i: 'lj',
  l: 'ij',
  j: 'il',
  u: 'n',
};

/** Letters Rae must press. Spaces and punctuation never appear here. */
export function typeablesOf(target: string): string[] {
  return [...target.toLowerCase()].filter((ch) => /[a-z]/.test(ch));
}

export function nextTypeLetter(target: string, typedLetters: number): string | null {
  return typeablesOf(target)[typedLetters] ?? null;
}

/** How much of the shown phrase is solid ink, including spaces the cursor hops over. */
export function filledPrefix(target: string, typedLetters: number): string {
  let seen = 0;
  let i = 0;
  for (; i < target.length; i++) {
    const ch = target[i] ?? '';
    if (/[a-z]/i.test(ch)) {
      if (seen === typedLetters) break;
      seen += 1;
    }
  }
  while (i < target.length && !/[a-z]/i.test(target[i] ?? '')) i += 1;
  return target.slice(0, i);
}

export interface TypeKeyResult {
  typedLetters: number;
  accepted: boolean;
  done: boolean;
}

/**
 * Case-insensitive. A matching letter commits, then spaces and punctuation
 * auto-advance so Rae never presses them. Any other key bounces off.
 */
export function applyTypeKey(target: string, typedLetters: number, key: string): TypeKeyResult {
  const letters = typeablesOf(target);
  if (typedLetters >= letters.length) {
    return { typedLetters, accepted: true, done: true };
  }
  const need = letters[typedLetters] ?? '';
  const pressed = key.length === 1 ? key.toLowerCase() : '';
  if (pressed !== need) return { typedLetters, accepted: false, done: false };
  const next = typedLetters + 1;
  return { typedLetters: next, accepted: true, done: next >= letters.length };
}

/** Next letter plus two distractors. L1–L3 never use mirror-letter pairs. */
export function letterStrip(letter: string, level: Level, rng: Rng): string[] {
  const ban = new Set([letter]);
  if (level <= 3) {
    for (const ch of CONFUSABLE[letter] ?? '') ban.add(ch);
  }
  const pool = [...'abcdefghijklmnopqrstuvwxyz'].filter((ch) => !ban.has(ch));
  const extra = shuffle(rng, pool).slice(0, 2);
  return shuffle(rng, [letter, ...extra]);
}
