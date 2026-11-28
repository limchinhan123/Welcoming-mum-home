import type { ConfirmQuestion, GenHistory, Level, NumberEntryQuestion } from '../types';
import type { Rng } from '../rng';
import { hashString, randInt } from './helpers';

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
