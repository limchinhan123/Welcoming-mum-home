/**
 * Plans the clip bank from inventory.json. Whole sentences when a sentence shape has few
 * variants; otherwise static phrases + single slot words (numbers, foods, takers).
 * Output: scripts/voice/bank-plan.json  { sentences: Item[], fragments: Item[] }
 */
import { readFileSync, writeFileSync } from 'node:fs';
import {
  LETTER_PREFIX,
  keyOf,
  segmentsOf,
  numberWords,
  type Segment,
} from '../../src/audio/speechText.ts';

const inv = JSON.parse(readFileSync('scripts/voice/inventory.json', 'utf8')) as {
  fixed: string[];
  generated: string[];
};
const WHOLE_LIMIT = 60;

const slotWords = new Set<string>();
for (let n = 0; n < 100; n++) for (const w of numberWords(n)) slotWords.add(w);
const ITEMS = [
  'apple',
  'orange',
  'banana',
  'carrot',
  'egg',
  'strawberry',
  'tomato',
  'bread',
  'broccoli',
  'milk',
  'penguin',
  'bunny',
  'noodle',
  'dumpling',
  'pizza',
  'chawanmushi',
  'fishcake',
];
const plural = (i: string) =>
  i === 'strawberry'
    ? 'strawberries'
    : i === 'tomato'
      ? 'tomatoes'
      : i === 'bunny'
        ? 'bunnies'
        : `${i}s`;
for (const i of ITEMS) {
  slotWords.add(i);
  slotWords.add(plural(i));
}
for (const t of ['birdie', 'daddy']) slotWords.add(t);

const isSlot = (t: string) => slotWords.has(t) || t.startsWith(LETTER_PREFIX);

const allSegs: Segment[] = [];
for (const line of [...inv.fixed, ...inv.generated]) allSegs.push(...segmentsOf(line));

// Distinct segments and the skeleton each belongs to.
const distinct = new Map<string, Segment>();
for (const s of allSegs) distinct.set(keyOf(s.tokens) + s.end, s);
const skeleton = (s: Segment) => s.tokens.map((t) => (isSlot(t) ? '*' : t)).join(' ') + s.end;
const bySkel = new Map<string, Segment[]>();
for (const s of distinct.values()) {
  const k = skeleton(s);
  bySkel.set(k, [...(bySkel.get(k) ?? []), s]);
}

const sentences = new Map<string, { tokens: string[]; end: string }>();
const frags = new Map<string, string[]>(); // key -> tokens
for (const [, group] of bySkel) {
  const chars = group.reduce((a, s) => a + keyOf(s.tokens).length + 2, 0);
  const isMath = group.some((s) =>
    s.tokens.some((t) => ['plus', 'take', 'times', 'divided'].includes(t)),
  );
  const whole = !isMath && (group.length <= 12 || (group.length <= WHOLE_LIMIT && chars <= 700));
  for (const s of group) {
    if (whole) {
      sentences.set(keyOf(s.tokens) + s.end, s);
      continue;
    }
    let run: string[] = [];
    const flush = () => {
      if (run.length) frags.set(keyOf(run), run.slice());
      run = [];
    };
    for (const t of s.tokens) {
      if (isSlot(t)) {
        flush();
        frags.set(t, [t]);
      } else run.push(t);
    }
    flush();
  }
}
// Letters also stand alone as whole one-word sentences ("B…").
const out = {
  sentences: [...sentences.entries()].map(([key, s]) => ({ key, tokens: s.tokens, end: s.end })),
  fragments: [...frags.entries()].map(([key, tokens]) => ({ key, tokens })),
};
writeFileSync('scripts/voice/bank-plan.json', JSON.stringify(out, null, 1));
console.log('segments', allSegs.length, 'distinct', distinct.size, 'skeletons', bySkel.size);
console.log('sentences', out.sentences.length, 'fragments', out.fragments.length);
const chars = (t: string[]) => t.join(' ').length + 2;
console.log(
  'chars sentences',
  out.sentences.reduce((a, s) => a + chars(s.tokens), 0),
  'frags',
  out.fragments.reduce((a, s) => a + chars(s.tokens), 0),
);
console.log(
  out.fragments
    .filter((f) => f.tokens.length > 1 || !slotWords.has(f.key))
    .map((f) => f.key)
    .join(' | '),
);
