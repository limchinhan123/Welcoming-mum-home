import type { ChoiceQuestion, GenHistory, Item, Level } from '../types';
import type { Rng } from '../rng';
import { hashString, pick, shuffle } from './helpers';

const NAMED: readonly Item[] = [
  'apple',
  'bunny',
  'pizza',
  'dumpling',
  'noodle',
  'penguin',
  'strawberry',
  'egg',
  'milk',
  'fishcake',
  'chawanmushi',
  'orange',
  'tomato',
  'bread',
  'carrot',
];

const CONFUSABLE: Record<string, string> = {
  b: 'dpq',
  d: 'bpq',
  p: 'qbd',
  q: 'pdb',
  m: 'n',
  n: 'm',
  i: 'l',
  l: 'i',
};

export function genLetter(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<Item> {
  const answer = pick(rng, NAMED);
  const letter = answer[0]!;
  const ban = new Set([letter]);
  if (level <= 3) for (const ch of CONFUSABLE[letter] ?? '') ban.add(ch);
  const distract = shuffle(
    rng,
    NAMED.filter((item) => item !== answer && !ban.has(item[0]!)),
  ).slice(0, 2);
  const options = shuffle(rng, [answer, ...distract]);
  return {
    id: hashString(`letter|${level}|${answer}|${options.join('.')}`),
    type: 'phonics',
    skill: 'phonics',
    level,
    player: 'rae',
    input: 'choice',
    prompt: {
      say: `${letter}… which one starts with ${letter}?`,
      clips: ['starts_with', `letter_${letter}`],
    },
    visual: { kind: 'picture', pictureId: `letter_${letter}` },
    options,
    answer,
    hintScaffold: 'highlight',
  };
}
