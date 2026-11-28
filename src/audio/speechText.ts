/**
 * Turns a spoken line into segments of lowercase tokens that the clip bank can match.
 * Shared by the runtime player and the offline bank builder (scripts/voice).
 */

const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function numberWords(n: number): string[] {
  if (n < 0 || !Number.isFinite(n)) return [String(n)];
  if (n < 20) return [ONES[n]!];
  if (n < 100) {
    const unit = n % 10;
    return unit === 0 ? [TENS[Math.floor(n / 10)]!] : [TENS[Math.floor(n / 10)]!, ONES[unit]!];
  }
  if (n === 100) return ['one', 'hundred'];
  return String(n)
    .split('')
    .map((d) => ONES[Number(d)]!);
}

const SYMBOLS: Record<string, string> = {
  '+': ' plus ',
  '−': ' take away ',
  '–': ' take away ',
  '×': ' times ',
  '÷': ' divided by ',
  '=': ' equals ',
};

export type SegmentEnd = '.' | '!' | '?';
export interface Segment {
  tokens: string[];
  end: SegmentEnd;
}

/** Token for a spoken letter name, e.g. `letter:b`. */
export const LETTER_PREFIX = 'letter:';

export function segmentsOf(raw: string): Segment[] {
  let text = raw.trim();
  // "b… which one starts with b?" — a lone letter there is the letter's name, not the word "a".
  text = text.replace(
    /^([A-Za-z])(?=…)/,
    (_m, ch: string) => ` ${LETTER_PREFIX}${ch.toLowerCase()} `,
  );
  text = text.replace(
    /(starts with )([A-Za-z])(?![A-Za-z])/i,
    (_m, pre: string, ch: string) => `${pre}${LETTER_PREFIX}${ch.toLowerCase()} `,
  );
  text = text.replace(/[+−–×÷=]/g, (s) => SYMBOLS[s] ?? s);
  text = text.replace(/\d+/g, (d) => ` ${numberWords(Number(d)).join(' ')} `);
  text = text.replace(/["“”]/g, ' ').replace(/[’]/g, "'");
  const out: Segment[] = [];
  const parts = text.split(/([.!?…]+)/);
  for (let i = 0; i < parts.length; i += 2) {
    const body = parts[i] ?? '';
    const punct = parts[i + 1] ?? '.';
    const tokens = body
      .toLowerCase()
      .split(/[^a-z0-9'\u003a]+/)
      .map((t) => t.replace(/^'+|'+$/g, ''))
      .filter((t) => t.length > 0);
    if (tokens.length === 0) continue;
    const end: SegmentEnd = punct.includes('?') ? '?' : punct.includes('!') ? '!' : '.';
    out.push({ tokens, end });
  }
  return out;
}

export function keyOf(tokens: readonly string[]): string {
  return tokens.join(' ');
}
