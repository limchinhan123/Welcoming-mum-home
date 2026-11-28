import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import { SHAPES } from '../../content/shapes';
import { hashString, optionCount, pick, shuffle } from './helpers';

export function genShape(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<string> {
  const pool = SHAPES.slice(0, level === 1 ? 3 : level === 2 ? 4 : 6);
  const target = pick(rng, pool);
  const count = optionCount(level);
  const distract = shuffle(
    rng,
    pool.filter((shape) => shape !== target),
  ).slice(0, count - 1);
  const options = shuffle(rng, [target, ...distract]);
  return {
    id: hashString(`shape|${level}|${target}|${options.join(',')}`),
    type: 'shape',
    skill: 'shape',
    level,
    player: 'rae',
    input: 'choice',
    prompt: { say: `Find the ${target}!`, clips: ['find_the', `shape_${target}`] },
    visual: { kind: 'shapes', holeShape: target },
    options,
    answer: target,
    hintScaffold: 'pulseHole',
  };
}
