import type { ChoiceQuestion, GenHistory, Item, Level } from '../types';
import type { Rng } from '../rng';
import { ITEMS_EASY, hashString, optionCount, pick, shuffle } from './helpers';

const PATTERNS: Record<Level, readonly string[]> = {
  1: ['AB'],
  2: ['AB', 'AAB'],
  3: ['AB', 'AAB', 'ABB'],
  4: ['ABC', 'AAB', 'ABB'],
  5: ['ABC', 'AABB', 'ABAC'],
};

export function genPattern(level: Level, rng: Rng, _history?: GenHistory): ChoiceQuestion<Item> {
  const tpl = pick(rng, PATTERNS[level]);
  const kinds = [...new Set(tpl)];
  const symbols = shuffle(rng, ITEMS_EASY).slice(0, kinds.length);
  const map = Object.fromEntries(kinds.map((key, i) => [key, symbols[i]!])) as Record<string, Item>;
  const shownLen = (level <= 2 ? tpl.length * 2 : tpl.length * 2 + 1) + 1;
  const seq = Array.from({ length: shownLen }, (_, i) => map[tpl[i % tpl.length]!]!);
  const answer = seq.pop()!;
  const fillers = ITEMS_EASY.filter((item) => !symbols.includes(item) && item !== answer);
  const near = symbols.filter((item) => item !== answer);
  const count = optionCount(level);
  const distract = shuffle(rng, [...near, ...fillers]).slice(0, count - 1);
  const options = shuffle(rng, [answer, ...distract]);
  return {
    id: hashString(`pattern|${level}|${tpl}|${seq.join('.')}|${answer}`),
    type: 'pattern',
    skill: 'pattern',
    level,
    player: 'rae',
    input: 'choice',
    prompt: { say: 'What comes next?', clips: ['what_comes_next'] },
    visual: { kind: 'sequence', items: seq },
    options,
    answer,
    hintScaffold: 'chantPattern',
  };
}
