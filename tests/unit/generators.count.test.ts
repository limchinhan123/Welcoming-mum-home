import { describe, expect, it } from 'vitest';
import { genCount } from '../../src/game/generators/count';
import { mulberry32 } from '../../src/game/rng';
import type { Level } from '../../src/game/types';

const RANGE: Record<number, [number, number]> = {
  1: [1, 3],
  2: [1, 5],
  3: [3, 7],
  4: [4, 9],
  5: [5, 9],
};

describe('genCount', () => {
  it.each([1, 2, 3, 4, 5] as const)(
    'L%i: answer in range, options distinct and contain it',
    (lvl) => {
      const rng = mulberry32(7 + lvl);
      const [lo, hi] = RANGE[lvl]!;
      for (let i = 0; i < 5000; i++) {
        const q = genCount(lvl as Level, rng);
        expect(q.answer).toBeGreaterThanOrEqual(lo);
        expect(q.answer).toBeLessThanOrEqual(hi);
        expect(q.answer).toBeGreaterThanOrEqual(1);
        expect(q.answer).toBeLessThanOrEqual(9);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options).toContain(q.answer);
        expect(q.options.length).toBe(lvl === 1 ? 2 : 3);
        for (const opt of q.options) {
          expect(opt).toBeGreaterThanOrEqual(1);
          expect(opt).toBeLessThanOrEqual(9);
        }
        expect(q.prompt.say.toLowerCase()).not.toMatch(/wrong|incorrect/);
      }
    },
  );
});
