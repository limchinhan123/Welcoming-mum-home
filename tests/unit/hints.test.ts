import { afterEach, describe, expect, it, vi } from 'vitest';
import { HintLadder } from '../../src/game/hints';

describe('hint ladder', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('climbs on misses and always leaves the card answerable', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const hint = new HintLadder('rae');
    hint.reset();
    expect(hint.wrong().step).toBe(1);
    expect(hint.wrong().step).toBe(2);
    expect(hint.wrong().step).toBe(3);
    expect(hint.wrong().step).toBe(3);
  });

  it('shimmers at 8s and steps on the idle clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const hint = new HintLadder('rae');
    hint.reset();
    vi.advanceTimersByTime(8_000);
    expect(hint.poll()).toMatchObject({ shimmer: true, step: 0 });
    vi.advanceTimersByTime(7_000);
    expect(hint.poll().step).toBe(1);
    vi.advanceTimersByTime(10_000);
    expect(hint.poll().step).toBe(2);
    vi.advanceTimersByTime(10_000);
    expect(hint.poll().step).toBe(3);
  });

  it('gives Brandon one idle hint at 30s', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const hint = new HintLadder('brandon');
    hint.reset();
    vi.advanceTimersByTime(15_000);
    expect(hint.poll().step).toBe(0);
    vi.advanceTimersByTime(15_000);
    expect(hint.poll().step).toBe(1);
    expect(hint.wrong().step).toBe(1);
    expect(hint.wrong().step).toBe(2);
  });
});
