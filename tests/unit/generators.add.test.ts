import { describe, expect, it } from 'vitest';
import { genAdd } from '../../src/game/generators/add';
import { mulberry32 } from '../../src/game/rng';
import type { Level } from '../../src/game/types';

describe('genAdd', () => {
  it.each([1, 2, 3, 4, 5] as const)(
    'L%i: operands ≥ 1, sum < 10, answer in distinct options',
    (lvl) => {
      const rng = mulberry32(42 + lvl);
      for (let i = 0; i < 5000; i++) {
        const q = genAdd(lvl as Level, rng);
        expect(q.visual.kind).toBe('objects');
        if (q.visual.kind !== 'objects') continue;
        const [a, b] = q.visual.groups;
        expect(a).toBeGreaterThanOrEqual(1);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(a! + b!).toBeLessThan(10);
        expect(q.answer).toBe(a! + b!);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options).toContain(q.answer);
        expect(q.options.length).toBe(lvl === 1 ? 2 : 3);
        for (const opt of q.options) {
          expect(opt).toBeGreaterThanOrEqual(1);
          expect(opt).toBeLessThanOrEqual(9);
        }
        if (lvl >= 5) expect(q.visual.showNumerals).toBe(true);
      }
    },
  );
});
