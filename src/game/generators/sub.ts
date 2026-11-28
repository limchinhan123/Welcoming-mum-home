import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import { hashString, numberOptions, optionCount, pick, pickItem, plural, randInt } from './helpers';
import type { Item } from '../types';

const CONSTRAINTS: readonly { a: [number, number]; b: [number, number]; min: number }[] = [
  { a: [2, 3], b: [1, 1], min: 1 },
  { a: [3, 5], b: [1, 2], min: 1 },
  { a: [4, 7], b: [1, 3], min: 1 },
  { a: [5, 9], b: [1, 4], min: 0 },
  { a: [5, 9], b: [2, 6], min: 0 },
];

const BORROW: readonly Item[] = [
  'apple',
  'egg',
  'strawberry',
  'dumpling',
  'penguin',
  'bunny',
  'pizza',
  'noodle',
  'fishcake',
  'chawanmushi',
];
const TAKERS = ['bird', 'muse', 'daddy'] as const;

const TAKER_SAY = { bird: 'birdie', muse: 'Muse', daddy: 'Daddy' } as const;

export function genSub(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<number> {
  const C = CONSTRAINTS[level - 1]!;
  let a = 2;
  let b = 1;
  do {
    a = randInt(rng, C.a[0], C.a[1]);
    b = randInt(rng, C.b[0], C.b[1]);
  } while (a - b < C.min);
  const item = pickItem(BORROW, _history);
  const taker = pick(rng, TAKERS);
  const id = hashString(`sub|${level}|${item}|${a}|${b}|${taker}`);
  const left = a - b;
  const say =
    left === 0
      ? `There are ${a} ${plural(item, a)}. ${TAKER_SAY[taker]} takes ${b}! How many are left?`
      : `There are ${a} ${plural(item, a)}. ${TAKER_SAY[taker]} takes ${b}! How many are left?`;
  return {
    id,
    type: 'sub',
    skill: 'sub',
    level,
    player: 'rae',
    input: 'choice',
    prompt: {
      say,
      clips: [
        'there_are',
        `n_${a}`,
        `item_${item}_pl`,
        `taker_${taker}`,
        'takes',
        `n_${b}`,
        'how_many_left',
      ],
    },
    visual: {
      kind: 'objects',
      item,
      groups: [a],
      removeCount: b,
      taker,
      op: '-',
      showNumerals: level >= 5,
    },
    answer: left,
    options: numberOptions(rng, left, optionCount(level), C.min, 9),
    hintScaffold: 'removeAndCount',
  };
}
