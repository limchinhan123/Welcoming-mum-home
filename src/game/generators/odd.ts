import type { ChoiceQuestion, GenHistory, Item, Level } from '../types';
import type { Rng } from '../rng';
import { hashString, pick, randInt, shuffle } from './helpers';

const FRUIT: readonly Item[] = ['apple', 'banana', 'orange', 'strawberry'];
const VEG: readonly Item[] = ['carrot', 'broccoli', 'tomato'];
const TREAT: readonly Item[] = ['pizza', 'dumpling', 'noodle', 'chawanmushi', 'fishcake'];
const FRIEND: readonly Item[] = ['penguin', 'bunny'];

export function genOdd(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<string> {
  let shown: Item[];
  let say: string;
  if (level <= 2) {
    const same = pick(rng, FRUIT);
    const odd = pick(rng, FRIEND);
    shown = [same, same, same, odd];
    say = 'Which one is not like the others?';
  } else if (level <= 4) {
    const foods = shuffle(rng, FRUIT).slice(0, 3);
    const odd = pick(rng, TREAT);
    shown = [...foods, odd];
    say = 'Which one is not a fruit?';
  } else {
    const foods = shuffle(rng, FRUIT).slice(0, 3);
    const odd = pick(rng, VEG);
    shown = [...foods, odd];
    say = 'Which one is not a fruit?';
  }
  const order = shuffle(
    rng,
    shown.map((item, index) => ({ item, index })),
  );
  const items = order.map((slot) => slot.item);
  const answer = String(order.findIndex((slot) => slot.index === shown.length - 1));
  const salt = randInt(rng, 0, 999);
  return {
    id: hashString(`odd|${level}|${items.join('.')}|${answer}|${salt}`),
    type: 'odd',
    skill: 'odd',
    level,
    player: 'rae',
    input: 'choice',
    prompt: { say, clips: ['odd_one'] },
    visual: { kind: 'sequence', items },
    options: items.map((_, i) => String(i)),
    answer,
    hintScaffold: 'highlight',
  };
}
