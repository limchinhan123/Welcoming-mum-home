import type { ChoiceQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import { hashString, optionCount, pick, shuffle } from './helpers';

const COLOURS = [
  { id: 'red', icon: 'apple', like: 'an apple' },
  { id: 'yellow', icon: 'banana', like: 'a banana' },
  { id: 'green', icon: 'broccoli', like: 'a broccoli' },
  { id: 'blue', icon: 'penguin', like: 'a penguin' },
  { id: 'orange', icon: 'orange', like: 'an orange' },
  { id: 'pink', icon: 'bunny', like: 'a bunny' },
  { id: 'purple', icon: 'grape', like: 'a grape' },
] as const;

const CLASH: Record<string, string> = {
  red: 'green',
  green: 'red',
  blue: 'purple',
  purple: 'blue',
};

export function genColour(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<string> {
  const pool =
    level <= 1
      ? COLOURS.filter((c) => c.id === 'red' || c.id === 'yellow' || c.id === 'blue')
      : level === 2
        ? COLOURS.filter((c) => ['red', 'yellow', 'blue', 'green'].includes(c.id))
        : COLOURS;
  const target = pick(rng, pool);
  const count = optionCount(level);
  let distract = pool.filter((c) => c.id !== target.id);
  if (level <= 3) distract = distract.filter((c) => c.id !== CLASH[target.id]);
  const chosen = shuffle(rng, distract).slice(0, count - 1);
  const options = shuffle(rng, [target, ...chosen]);
  const say =
    level >= 4 && rng() < 0.5
      ? `Which one is the same colour as the ${target.id} bag?`
      : `Which one is ${target.id}? Like ${target.like}!`;
  return {
    id: hashString(`colour|${level}|${target.id}|${options.map((c) => c.id).join(',')}`),
    type: 'colour',
    skill: 'colour',
    level,
    player: 'rae',
    input: 'choice',
    prompt: { say, clips: ['which_colour', `colour_${target.id}`] },
    visual: { kind: 'picture', pictureId: `colour_${target.id}` },
    options: options.map((c) => c.id),
    optionIcons: options.map((c) => c.icon),
    answer: target.id,
    hintScaffold: 'highlight',
  };
}
