/**
 * Enumerates every string the game can speak, by running each generator over many seeds.
 * Output: scripts/voice/inventory.json  { fixed: string[], generated: string[] }
 */
import { writeFileSync } from 'node:fs';
import { mulberry32 } from '../../src/game/rng.ts';
import * as G from '../../src/game/generators/index.ts';
import { STRINGS } from '../../src/content/strings.en.ts';
import { FAMILY_TRIVIA } from '../../src/game/generators/brandon.ts';
import type { Level } from '../../src/game/types.ts';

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

const generated = new Set<string>();
for (const gen of gens) {
  for (const level of [1, 2, 3, 4, 5] as Level[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const rng = mulberry32(seed * 7919 + level);
      const hist = {
        recentHashes: [],
        recentTargets: Array.from({ length: seed % 40 }, () => 'x'),
      };
      const q = (gen as (l: Level, r: () => number, h: unknown) => { prompt: { say: string } })(
        level,
        rng,
        hist,
      );
      generated.add(q.prompt.say);
    }
  }
}
generated.add(G.brandonIntroCard().prompt.say);

const fixed = new Set<string>([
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
]);
for (const f of FAMILY_TRIVIA) generated.add(f.q);

writeFileSync(
  'scripts/voice/inventory.json',
  JSON.stringify({ fixed: [...fixed], generated: [...generated].sort() }, null, 1),
);
console.log('fixed', fixed.size, 'generated', generated.size);
