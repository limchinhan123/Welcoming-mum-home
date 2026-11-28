import type { GenHistory, Item, Level } from '../types';
import type { Rng } from '../rng';

export const ITEMS = [
  'apple',
  'orange',
  'banana',
  'carrot',
  'egg',
  'strawberry',
  'tomato',
  'bread',
  'broccoli',
  'milk',
  'penguin',
  'bunny',
  'noodle',
  'dumpling',
  'pizza',
  'chawanmushi',
  'fishcake',
] as const satisfies readonly Item[];

export const ITEMS_EASY = [
  'apple',
  'egg',
  'strawberry',
  'bunny',
  'dumpling',
  'penguin',
  'pizza',
  'noodle',
] as const satisfies readonly Item[];

const FAVOURITES = new Set<string>([
  'penguin',
  'bunny',
  'dumpling',
  'noodle',
  'pizza',
  'chawanmushi',
  'fishcake',
  'apple',
  'egg',
]);

/** Walk a wheel that repeats Rae's favourites, so a session doesn't stick on one food. */
export function pickItem(pool: readonly Item[], history?: GenHistory): Item {
  const unique: Item[] = [];
  for (const item of pool) if (!unique.includes(item)) unique.push(item);
  const faves = unique.filter((item) => FAVOURITES.has(item));
  const wheel: Item[] = [];
  let fi = 0;
  unique.forEach((item, index) => {
    wheel.push(item);
    if (faves.length > 0 && index % 2 === 0) {
      wheel.push(faves[fi % faves.length]!);
      fi += 1;
    }
  });
  const seen = history?.recentTargets.length ?? 0;
  let item = wheel[seen % wheel.length]!;
  const last = history?.recentTargets[history.recentTargets.length - 1];
  if (last === item) item = wheel[(seen + 1) % wheel.length]!;
  return item;
}

const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
];

export function randInt(rng: Rng, lo: number, hi: number): number {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

export function optionCount(level: Level): 2 | 3 {
  return level <= 1 ? 2 : 3;
}

/**
 * Near-miss numeric options. Always `count` long, distinct, inside [lo, hi],
 * and containing `answer`. Near misses are preferred; the rest of the range
 * fills in when the answer sits on the edge (so L1's 2 options and L5's 3
 * both stay full).
 */
export function numberOptions(rng: Rng, answer: number, count: 2 | 3, lo = 0, hi = 9): number[] {
  const near = [answer - 1, answer + 1, answer - 2, answer + 2].filter(
    (n) => n >= lo && n <= hi && n !== answer,
  );
  const rest: number[] = [];
  for (let n = lo; n <= hi; n++) {
    if (n !== answer && !near.includes(n)) rest.push(n);
  }
  const pool = [...shuffle(rng, near), ...shuffle(rng, rest)];
  const opts = [answer, ...pool.slice(0, count - 1)];
  return shuffle(rng, opts);
}

export function plural(item: string, n: number): string {
  if (n === 1) return item;
  if (item === 'strawberry') return 'strawberries';
  if (item === 'tomato') return 'tomatoes';
  if (item === 'bunny') return 'bunnies';
  return `${item}s`;
}

export function numWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

export function cap(s: string): string {
  return s.length === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1);
}

export function hashString(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function asLevel(level: number): Level {
  const n = Math.min(5, Math.max(1, Math.round(level)));
  return n as Level;
}
