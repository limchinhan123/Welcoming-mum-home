/**
 * Turns bank-plan.json into TTS batches (scripts/voice/batches/batch-NN.json).
 * Each batch is one HeyGen create_speech call; word timestamps slice it into clips.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { LETTER_PREFIX } from '../../src/audio/speechText.ts';

interface PlanItem {
  key: string;
  tokens: string[];
  end?: string;
}
const plan = JSON.parse(readFileSync('scripts/voice/bank-plan.json', 'utf8')) as {
  sentences: PlanItem[];
  fragments: PlanItem[];
};

const LETTER_NAMES: Record<string, string> = {
  a: 'ay',
  b: 'bee',
  c: 'see',
  d: 'dee',
  e: 'ee',
  f: 'eff',
  g: 'gee',
  h: 'aitch',
  i: 'eye',
  j: 'jay',
  k: 'kay',
  l: 'ell',
  m: 'em',
  n: 'en',
  o: 'oh',
  p: 'pee',
  q: 'cue',
  r: 'are',
  s: 'ess',
  t: 'tee',
  u: 'you',
  v: 'vee',
  w: 'double you',
  x: 'ex',
  y: 'why',
  z: 'zed',
};
const LETTER_IPA: Record<string, string> = {
  a: '/eɪ/',
  b: '/biː/',
  c: '/siː/',
  d: '/diː/',
  e: '/iː/',
  f: '/ɛf/',
  m: '/ɛm/',
  n: '/ɛn/',
  o: '/oʊ/',
  p: '/piː/',
  s: '/ɛs/',
  t: '/tiː/',
};
const NAMES = new Set(['mummy', "mummy's", 'daddy', 'muse', 'rae']);

function render(token: string): string {
  if (token.startsWith(LETTER_PREFIX)) {
    const l = token.slice(LETTER_PREFIX.length);
    const ipa = LETTER_IPA[l];
    const name = LETTER_NAMES[l] ?? l;
    return ipa ? `<pron ipa="${ipa}">${name}</pron>` : name;
  }
  if (token === 'rae') return '<pron ipa="/reɪ/">Rae</pron>';
  if (token === 'chawanmushi') return '<pron ipa="/tʃɑːwɑːnmuːʃi/">chawanmushi</pron>';
  if (token === 'chawanmushis') return '<pron ipa="/tʃɑːwɑːnmuːʃiz/">chawanmushis</pron>';
  if (token === 'i') return 'I';
  if (token === 'mummy' || token === 'daddy' || token === 'muse')
    return token[0]!.toUpperCase() + token.slice(1);
  if (token === "mummy's") return "Mummy's";
  return token;
}
void NAMES;

const wordsIn = (tokens: string[]) => tokens.reduce((n, t) => n + (t === 'w' ? 1 : 1), 0);
const idOf = (kind: string, key: string) =>
  `${kind}-${createHash('sha1').update(key).digest('hex').slice(0, 8)}`;

function sentenceText(p: PlanItem): string {
  const s = p.tokens.map(render).join(' ');
  return s[0]!.toUpperCase() + s.slice(1) + (p.end ?? '.');
}

// Seeded shuffle so fragment words are not spoken in counting order.
function shuffle<T>(arr: T[], seed: number): T[] {
  let a = seed;
  const rnd = () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296;
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Item {
  id: string;
  key: string;
  kind: 'sentence' | 'fragment';
  nwords: number;
  text: string;
  end?: string;
}
const sentenceItems: Item[] = plan.sentences.map((p) => ({
  id: idOf('s', p.key),
  key: p.key,
  kind: 'sentence',
  nwords: wordsIn(p.tokens),
  text: sentenceText(p),
  end: p.end,
}));
const fragItems: Item[] = shuffle(plan.fragments, 7).map((p) => ({
  id: idOf('f', p.key),
  key: p.key,
  kind: 'fragment',
  nwords: wordsIn(p.tokens),
  text: p.tokens.map(render).join(' '),
}));

mkdirSync('scripts/voice/batches', { recursive: true });
const batches: { name: string; text: string; items: Item[] }[] = [];
let cur: Item[] = [];
let len = 0;
const MAX = 1100;
const flush = (kind: string) => {
  if (!cur.length) return;
  const text =
    kind === 'sentence'
      ? cur.map((i) => i.text).join(' ')
      : cur.map((i) => i.text).join(', ') + '.';
  batches.push({ name: `batch-${String(batches.length + 1).padStart(2, '0')}`, text, items: cur });
  cur = [];
  len = 0;
};
for (const it of shuffle(sentenceItems, 3)) {
  if (len + it.text.length > MAX) flush('sentence');
  cur.push(it);
  len += it.text.length + 1;
}
flush('sentence');
for (const it of fragItems) {
  if (len + it.text.length > 900) flush('fragment');
  cur.push(it);
  len += it.text.length + 2;
}
flush('fragment');
for (const b of batches)
  writeFileSync(`scripts/voice/batches/${b.name}.json`, JSON.stringify(b, null, 1));
console.log(batches.map((b) => `${b.name}:${b.items.length}items/${b.text.length}ch`).join(' '));
