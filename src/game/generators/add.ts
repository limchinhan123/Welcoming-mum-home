import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import {
  ITEMS,
  ITEMS_EASY,
  cap,
  hashString,
  numWord,
  numberOptions,
  optionCount,
  pick,
  pickItem,
  plural,
  randInt,
} from './helpers';

const CONSTRAINTS: readonly { a: [number, number]; b: [number, number]; max: number }[] = [
  { a: [1, 2], b: [1, 1], max: 3 },
  { a: [1, 4], b: [1, 2], max: 5 },
  { a: [1, 5], b: [1, 4], max: 7 },
  { a: [1, 7], b: [1, 5], max: 9 },
  { a: [2, 8], b: [1, 7], max: 9 },
];

const STORIES = ['mummy_gets_more', 'daddy_adds', 'muse_brings'] as const;

export function genAdd(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<number> {
  const C = CONSTRAINTS[level - 1]!;
  let a = 1;
  let b = 1;
  do {
    a = randInt(rng, C.a[0], C.a[1]);
    b = randInt(rng, C.b[0], C.b[1]);
  } while (a + b > C.max);
  const item = pickItem(level <= 2 ? ITEMS_EASY : ITEMS, _history);
  const story = pick(rng, STORIES);
  const id = hashString(`add|${level}|${item}|${a}|${b}`);
  return {
    id,
    type: 'add',
    skill: 'add',
    level,
    player: 'rae',
    input: 'choice',
    prompt: {
      say: `${cap(numWord(a))} ${plural(item, a)}… and ${b} more! How many now?`,
      clips: [story, `n_${a}`, `item_${item}_pl`, 'and', `n_${b}`, 'more', 'how_many_now'],
    },
    visual: { kind: 'objects', item, groups: [a, b], op: '+', showNumerals: level >= 5 },
    answer: a + b,
    options: numberOptions(rng, a + b, optionCount(level), 1, 9),
    hintScaffold: 'mergeAndCount',
  };
}
