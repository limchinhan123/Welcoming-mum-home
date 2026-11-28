import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import {
  ITEMS,
  ITEMS_EASY,
  hashString,
  numberOptions,
  optionCount,
  pickItem,
  plural,
  randInt,
} from './helpers';

const RANGES: readonly [number, number][] = [
  [1, 3],
  [1, 5],
  [3, 7],
  [4, 9],
  [5, 9],
];

export function genCount(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<number> {
  const [lo, hi] = RANGES[level - 1]!;
  const n = randInt(rng, lo, hi);
  const item = pickItem(level <= 2 ? ITEMS_EASY : ITEMS, _history);
  const layout = level <= 2 ? 'row' : level <= 4 ? 'tenframe' : 'cluster';
  const id = hashString(`count|${level}|${item}|${n}|${layout}`);
  return {
    id,
    type: 'count',
    skill: 'count',
    level,
    player: 'rae',
    input: 'choice',
    prompt: {
      say: `How many ${plural(item, 2)}?`,
      clips: ['how_many', `item_${item}_pl`],
    },
    visual: { kind: 'objects', item, groups: [n], layout },
    answer: n,
    options: numberOptions(rng, n, optionCount(level), 1, 9),
    hintScaffold: 'countAlong',
  };
}
