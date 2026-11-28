import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planFromManifest, type Plan } from '../../src/audio/voice';
import { segmentsOf } from '../../src/audio/speechText';
import { mulberry32 } from '../../src/game/rng';
import * as G from '../../src/game/generators';
import { STRINGS } from '../../src/content/strings.en';
import { FAMILY_TRIVIA } from '../../src/game/generators/brandon';
import type { Level } from '../../src/game/types';

const manifest = JSON.parse(readFileSync('public/voice/manifest.json', 'utf8'));
type Manifest = Parameters<typeof planFromManifest>[1];
const m = manifest as Manifest;

const plan = (text: string): Plan | null => planFromManifest(text, m);

describe('speech text', () => {
  it('reads sums aloud', () => {
    expect(segmentsOf('47 − 9')[0]!.tokens).toEqual(['forty', 'seven', 'take', 'away', 'nine']);
    expect(segmentsOf('3 × 8')[0]!.tokens).toEqual(['three', 'times', 'eight']);
  });
  it('treats a lone letter as its name', () => {
    expect(segmentsOf('b… which one starts with b?')[1]!.tokens.at(-1)).toBe('letter:b');
  });
});

describe('clip bank coverage', () => {
  it('covers every fixed line', () => {
    const lines = [
      STRINGS.intro,
      STRINGS.titleHello,
      STRINGS.titleResume,
      STRINGS.teamTitle,
      STRINGS.night,
      ...STRINGS.nudge,
      ...STRINGS.praiseRae,
      ...STRINGS.praiseDad,
      ...Object.values(STRINGS.locks),
      ...STRINGS.steffi,
    ];
    for (const line of lines) expect(plan(line), line).not.toBeNull();
  });

  it('covers every generated prompt over many seeds', () => {
    const gens = [
      G.genCount,
      G.genAdd,
      G.genSub,
      G.genBMath,
      G.genBOdd,
      G.genBFamily,
      G.genBDare,
      G.genType,
      G.genShape,
      G.genColour,
      G.genPattern,
      G.genOdd,
      G.genCompare,
      G.genJigsaw,
      G.genLetter,
    ] as const;
    const missing = new Set<string>();
    for (const gen of gens) {
      for (const level of [1, 2, 3, 4, 5] as Level[]) {
        for (let seed = 1; seed <= 300; seed++) {
          const rng = mulberry32(seed * 7919 + level);
          const history = {
            recentHashes: [],
            recentTargets: Array.from({ length: seed % 40 }, () => 'x'),
          };
          const q = (gen as (l: Level, r: () => number, h: unknown) => { prompt: { say: string } })(
            level,
            rng,
            history,
          );
          if (!plan(q.prompt.say)) missing.add(q.prompt.say);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('covers Daddy intro, family trivia and every two-digit sum', () => {
    expect(plan(G.brandonIntroCard().prompt.say)).not.toBeNull();
    for (const row of FAMILY_TRIVIA) expect(plan(row.q), row.q).not.toBeNull();
    for (let a = 0; a < 100; a += 7) {
      for (const op of ['+', '−', '×', '÷'])
        expect(plan(`${a} ${op} ${(a % 9) + 1}`)).not.toBeNull();
    }
    for (let n = 0; n <= 99; n++) expect(plan(`${n} + ${99 - n}`), String(n)).not.toBeNull();
  });

  it('reports a miss rather than guessing', () => {
    expect(plan('Quantum flapdoodle!')).toBeNull();
  });
});
