import type {
  ChoiceQuestion,
  ConfirmQuestion,
  GenHistory,
  Level,
  NumberEntryQuestion,
} from '../types';
import type { Rng } from '../rng';
import { hashString, pick, randInt, shuffle } from './helpers';

function mathQuestion(
  level: Level,
  say: string,
  answer: number,
  a: number,
  b: number,
  op: '+' | '-' | '×' | '÷',
): NumberEntryQuestion {
  return {
    id: hashString(`bmath|${level}|${op}|${a}|${b}`),
    type: 'b_math',
    skill: 'b_math',
    level,
    player: 'brandon',
    input: 'number',
    prompt: { say, clips: ['brandon_math'], speaker: 'brandon' },
    visual: { kind: 'math', a, b, op },
    answer,
    maxDigits: 2,
    hintScaffold: 'none',
  };
}

/** Brandon's sums stay inside 0–99 so two digits and Enter are always enough. */
export function genBMath(level: Level, rng: Rng, _history?: GenHistory): NumberEntryQuestion {
  if (level <= 1) {
    let a = 2;
    let b = 2;
    do {
      a = randInt(rng, 2, 12);
      b = randInt(rng, 2, 12);
    } while (a + b > 20);
    return mathQuestion(level, `${a} + ${b}`, a + b, a, b, '+');
  }
  if (level === 2) {
    const op = rng() < 0.5 ? '+' : '-';
    if (op === '+') {
      let a = 0;
      let b = 0;
      do {
        a = randInt(rng, 0, 50);
        b = randInt(rng, 0, 50);
      } while (a + b > 99);
      return mathQuestion(level, `${a} + ${b}`, a + b, a, b, '+');
    }
    const a = randInt(rng, 0, 50);
    const b = randInt(rng, 0, a);
    return mathQuestion(level, `${a} − ${b}`, a - b, a, b, '-');
  }
  if (level === 3) {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 9);
    return mathQuestion(level, `${a} × ${b}`, a * b, a, b, '×');
  }
  if (level === 4) {
    const op = rng() < 0.5 ? '+' : '-';
    if (op === '+') {
      let a = 10;
      let b = 10;
      do {
        a = randInt(rng, 10, 80);
        b = randInt(rng, 10, 80);
      } while (a + b > 99);
      return mathQuestion(level, `${a} + ${b}`, a + b, a, b, '+');
    }
    const a = randInt(rng, 20, 99);
    const b = randInt(rng, 10, Math.min(99, a));
    return mathQuestion(level, `${a} − ${b}`, a - b, a, b, '-');
  }
  const roll = rng();
  if (roll < 0.34) {
    const b = randInt(rng, 2, 9);
    const q = randInt(rng, 2, 9);
    const a = b * q;
    return mathQuestion(level, `${a} ÷ ${b}`, q, a, b, '÷');
  }
  if (roll < 0.67) {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 9);
    return mathQuestion(level, `${a} × ${b}`, a * b, a, b, '×');
  }
  let a = 10;
  let b = 10;
  do {
    a = randInt(rng, 10, 60);
    b = randInt(rng, 10, 40);
  } while (a + b > 99);
  return mathQuestion(level, `${a} + ${b}`, a + b, a, b, '+');
}

/** Adult-readable onboarding. Dismiss with Enter. It does not award a sparkle. */
export function brandonIntroCard(): ConfirmQuestion {
  return {
    id: 'intro-brandon',
    type: 'b_math',
    skill: 'b_math',
    level: 1,
    player: 'brandon',
    input: 'confirm',
    prompt: {
      say: 'Hi Daddy. Type the answer, then press Enter. J, K, L and semicolon pick a picture. Rae sets the pace.',
      clips: ['brandon_intro'],
      speaker: 'brandon',
    },
    visual: { kind: 'none' },
    hintScaffold: 'none',
    confirmBy: 'brandon',
    autoConfirmMs: 0,
  };
}

const ODD_GROUPS: Record<string, readonly string[]> = {
  fruit: ['apple', 'banana', 'orange', 'mango', 'grape', 'peach', 'plum', 'lemon'],
  veg: ['carrot', 'leek', 'broccoli', 'celery', 'onion', 'spinach', 'pea', 'kale'],
  colour: ['red', 'blue', 'green', 'yellow', 'purple', 'pink', 'gold', 'teal'],
  animal: ['penguin', 'bunny', 'cat', 'dog', 'duck', 'hen', 'fox', 'frog'],
  kitchen: ['spoon', 'fork', 'plate', 'cup', 'bowl', 'knife', 'pan', 'lid'],
  weather: ['rain', 'sun', 'cloud', 'wind', 'snow', 'storm', 'fog', 'hail'],
};

/** Four words, one of them from a different group. */
export function genBOdd(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<string> {
  const names = Object.keys(ODD_GROUPS);
  const home = pick(rng, names);
  let away = pick(rng, names);
  while (away === home) away = pick(rng, names);
  const goods = shuffle(rng, ODD_GROUPS[home]!).slice(0, 3);
  const odd = pick(rng, ODD_GROUPS[away]!);
  const options = shuffle(rng, [...goods, odd]);
  return {
    id: hashString(`bodd|${level}|${options.join('.')}|${odd}`),
    type: 'b_odd',
    skill: 'b_odd',
    level,
    player: 'brandon',
    input: 'choice',
    prompt: { say: 'Which word does not belong?', clips: ['brandon_odd'], speaker: 'brandon' },
    visual: { kind: 'none' },
    options,
    answer: odd,
    hintScaffold: 'highlight',
  };
}

export interface FamilyTrivia {
  q: string;
  options: readonly string[];
  answer: number;
}

export const FAMILY_TRIVIA: readonly FamilyTrivia[] = [
  { q: "What colour is Muse's shirt?", options: ['pink', 'blue', 'green', 'yellow'], answer: 0 },
  {
    q: 'Who is at the door with the bags?',
    options: ['Mummy', 'the postman', 'a dinosaur', 'nobody'],
    answer: 0,
  },
  {
    q: 'What does Rae love to hug?',
    options: ['Muse', 'a cactus', 'a toaster', 'a shoe'],
    answer: 0,
  },
  {
    q: 'Which food is a penguin friend, not a snack?',
    options: ['penguin', 'pizza', 'dumpling', 'apple'],
    answer: 0,
  },
  {
    q: "Rae's favourite noodle bowl?",
    options: ['fish cake udon', 'plain ice', 'a sock', 'sand'],
    answer: 0,
  },
  { q: 'Who plays beside Rae?', options: ['Daddy', 'the bird', 'the door', 'the lamp'], answer: 0 },
  {
    q: 'What colour is the front door?',
    options: ['sage green', 'neon red', 'black', 'striped'],
    answer: 0,
  },
  {
    q: 'Mummy is carrying too many…',
    options: ['grocery bags', 'ladders', 'drums', 'boats'],
    answer: 0,
  },
  {
    q: 'A little blue bird likes to sit on the…',
    options: ['leek', 'moon', 'keyboard', 'clock'],
    answer: 0,
  },
  {
    q: 'Chawanmushi is a little…',
    options: ['savoury custard', 'bicycle', 'hat', 'cloud'],
    answer: 0,
  },
  {
    q: 'How many locks are on the toy door?',
    options: ['five', 'zero', 'twenty', 'one hundred'],
    answer: 0,
  },
  { q: 'Who sets the pace?', options: ['Rae', 'the clock', 'nobody', 'the bird'], answer: 0 },
];

export function genBFamily(
  level: Level,
  rng: Rng,
  _history?: GenHistory,
  trivia: readonly FamilyTrivia[] = FAMILY_TRIVIA,
): ChoiceQuestion<string> {
  const bank = trivia.length > 0 ? trivia : FAMILY_TRIVIA;
  const row = pick(rng, bank);
  const correct = row.options[row.answer] ?? row.options[0]!;
  const options = shuffle(rng, row.options).slice(0, 4);
  const fixed = options.includes(correct) ? options : [correct, ...options.slice(0, 3)];
  return {
    id: hashString(`bfam|${level}|${row.q}|${fixed.join('.')}`),
    type: 'b_family',
    skill: 'b_family',
    level,
    player: 'brandon',
    input: 'choice',
    prompt: { say: row.q, clips: ['brandon_family'], speaker: 'brandon' },
    visual: { kind: 'none' },
    options: [...fixed],
    answer: correct,
    hintScaffold: 'highlight',
  };
}

const DARES = [
  'Do your best chicken dance!',
  'Roar like a tiny dinosaur!',
  'Give Muse a tickle attack!',
  'Say "Mummy is the best" in a robot voice!',
  'Hop on one foot and wave!',
  'Blow a kiss to the door!',
  'Wiggle like a noodle!',
  'Pretend the pizza is too hot!',
  'Flap your arms like the little bird!',
  'Do a sleepy penguin waddle!',
  'Clap a happy rhythm!',
  'Make the silliest smile for Rae!',
] as const;

/** Rae is the judge. She taps when Daddy has done the silly thing. It cannot be failed. */
export function genBDare(level: Level, rng: Rng, _history?: GenHistory): ConfirmQuestion {
  const say = pick(rng, DARES);
  return {
    id: hashString(`bdare|${level}|${say}`),
    type: 'b_dare',
    skill: 'b_dare',
    level,
    player: 'brandon',
    input: 'confirm',
    prompt: {
      say: `${say} Rae, tap the chicken when Daddy is done!`,
      clips: ['brandon_dare'],
      speaker: 'brandon',
    },
    visual: { kind: 'picture', pictureId: 'dare_chicken' },
    hintScaffold: 'none',
    confirmBy: 'rae',
    autoConfirmMs: 20_000,
  };
}
