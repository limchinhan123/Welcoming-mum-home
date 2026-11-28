import { describe, expect, it } from 'vitest';
import { genSub } from '../../src/game/generators/sub';
import { mulberry32 } from '../../src/game/rng';
import type { Level } from '../../src/game/types';

describe('genSub', () => {
  it.each([1, 2, 3, 4, 5] as const)('L%i: 0 ≤ answer ≤ 8, a ≤ 9, L1–3 stay at least 1', (lvl) => {
    const rng = mulberry32(99 + lvl);
    for (let i = 0; i < 5000; i++) {
      const q = genSub(lvl as Level, rng);
      expect(q.visual.kind).toBe('objects');
      if (q.visual.kind !== 'objects') continue;
      const a = q.visual.groups[0]!;
      const b = q.visual.removeCount!;
      expect(a).toBeLessThanOrEqual(9);
      expect(a).toBeGreaterThanOrEqual(1);
      expect(b).toBeGreaterThanOrEqual(1);
      expect(q.answer).toBe(a - b);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThanOrEqual(8);
      if (lvl <= 3) expect(q.answer).toBeGreaterThanOrEqual(1);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options).toContain(q.answer);
      expect(q.options.length).toBe(lvl === 1 ? 2 : 3);
    }
  });
});
