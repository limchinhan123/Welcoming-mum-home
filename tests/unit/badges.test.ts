import { describe, expect, it } from 'vitest';
import { pickBadges } from '../../src/game/badges';
import type { SessionStats } from '../../src/game/types';

function stats(partial: Partial<SessionStats> = {}): SessionStats {
  return {
    correctBySkill: {},
    hintsUsedTotal: 0,
    superHighFives: 0,
    daresDone: 0,
    sparklesBy: { rae: 0, brandon: 0, team: 0 },
    ...partial,
  };
}

describe('stickers', () => {
  it('gives both players at least two badges with nothing to compare', () => {
    const empty = pickBadges(stats());
    expect(empty.rae.length).toBeGreaterThanOrEqual(2);
    expect(empty.brandon.length).toBeGreaterThanOrEqual(2);
    const rich = pickBadges(
      stats({
        correctBySkill: { count: 2, add: 2, type: 2, shape: 1, pattern: 1, b_math: 5 },
        hintsUsedTotal: 4,
        daresDone: 1,
        superHighFives: 1,
      }),
    );
    expect(rich.rae.length).toBeGreaterThanOrEqual(2);
    expect(rich.rae.length).toBeLessThanOrEqual(3);
    expect(rich.brandon.length).toBeGreaterThanOrEqual(2);
    const titles = [...rich.rae, ...rich.brandon]
      .map((badge) => badge.title.toLowerCase())
      .join(' ');
    expect(titles).not.toMatch(/winner|most|score|lose/);
  });
});
