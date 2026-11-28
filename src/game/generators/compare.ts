import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import { ITEMS_EASY, hashString, pickItem, plural, randInt } from './helpers';

export function genCompare(level: Level, rng: Rng, history?: GenHistory): ChoiceQuestion<string> {
  const item = pickItem(ITEMS_EASY, history);
  const minGap = level <= 2 ? 3 : level === 3 ? 2 : 1;
  let left = randInt(rng, 1, 9);
  let right = randInt(rng, 1, 9);
  let same = false;
  if (level >= 5 && rng() < 0.34) {
    left = randInt(rng, 1, 9);
    right = left;
    same = true;
  } else {
    let guard = 0;
    while (Math.abs(left - right) < minGap && guard++ < 20) {
      left = randInt(rng, 1, 9);
      right = randInt(rng, 1, 9);
    }
    if (Math.abs(left - right) < minGap) {
      left = 1;
      right = 1 + minGap;
    }
  }
  const fewer = level >= 4 && !same && rng() < 0.5;
  const answer = same
    ? 'same'
    : fewer
      ? left < right
        ? 'left'
        : 'right'
      : left > right
        ? 'left'
        : 'right';
  const options = same ? ['left', 'right', 'same'] : ['left', 'right'];
  const word = fewer ? 'FEWER' : 'MORE';
  const name = plural(item, 2);
  const say = same
    ? `Which side has the same number of ${name}?`
    : `Which bag has ${word} ${name}?`;
  return {
    id: hashString(`compare|${level}|${item}|${left}|${right}|${answer}`),
    type: 'compare',
    skill: 'compare',
    level,
    player: 'rae',
    input: 'choice',
    prompt: { say, clips: ['which_bag'] },
    visual: { kind: 'compare', item, counts: [left, right] },
    options,
    answer,
    hintScaffold: 'highlight',
  };
}
