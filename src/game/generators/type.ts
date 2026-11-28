import type { GenHistory, Level, TypeQuestion } from '../types';
import type { Rng } from '../rng';
import { hashString, pick } from './helpers';

/** Short, speakable targets. A few of Rae's favourites sit in the longer levels. */
const WORDS: Record<Level, readonly string[]> = {
  1: ['rae', 'mum', 'hi', 'cat', 'dog', 'sun', 'yes', 'up'],
  2: ['bag', 'hat', 'bus', 'egg', 'pig', 'red', 'box', 'cup', 'hen', 'jam'],
  3: ['muse', 'love', 'home', 'door', 'milk', 'cake', 'fish', 'book', 'duck', 'star'],
  4: [
    'hi mummy',
    'i love you',
    'open door',
    'big hug',
    'my muse',
    'red apple',
    'yum pizza',
    'hi bunny',
  ],
  5: ['i see a cat', 'mummy is home', 'i love muse', 'open the door', 'i can type', 'i love pizza'],
};

function slug(target: string): string {
  return target.replace(/[^a-z]+/gi, '_').replace(/^_|_$/g, '');
}

export function genType(level: Level, rng: Rng, history?: GenHistory): TypeQuestion {
  const bank = WORDS[level];
  const fresh = bank.filter((word) => !history?.recentTargets.includes(word));
  const target = pick(rng, fresh.length > 0 ? fresh : bank);
  const typeables = [...target].filter((ch) => /[a-z]/i.test(ch));
  return {
    id: hashString(`type|${level}|${target}`),
    type: 'type',
    skill: 'type',
    level,
    player: 'rae',
    input: 'type',
    prompt: { say: `Let's type ${target}!`, clips: ['lets_type', `word_${slug(target)}`] },
    visual: { kind: 'picture', pictureId: `pic_${slug(target)}` },
    target,
    typeables,
    stripOptions: 3,
    distractorPolicy: level <= 3 ? 'visuallyDistinct' : 'any',
    hintScaffold: 'glowKey',
  };
}
