import type { PlayerId } from './types';

export interface HintSnapshot {
  step: 0 | 1 | 2 | 3;
  shimmer: boolean;
  attempts: number;
  changed: boolean;
}

/**
 * Per-card hint ladder.
 * Rae: step 1 on the 1st miss or 15s idle, step 2 at 2 misses / 25s, step 3 at 3 / 35s.
 * An 8s idle shimmer precedes step 1.
 * Brandon's idle hint is a single step at 30s. Misses still climb the ladder.
 * The ladder never goes backwards and never ends the card by itself.
 */
export class HintLadder {
  step: 0 | 1 | 2 | 3 = 0;
  attempts = 0;
  shimmer = false;
  private shownAt = 0;
  private last = 0;

  constructor(private readonly player: PlayerId) {}

  reset(now = Date.now()): void {
    this.step = 0;
    this.attempts = 0;
    this.shimmer = false;
    this.shownAt = now;
    this.last = now;
  }

  activity(now = Date.now()): void {
    this.last = now;
  }

  wrong(now = Date.now()): HintSnapshot {
    this.attempts += 1;
    this.last = now;
    return this.sync(now);
  }

  poll(now = Date.now()): HintSnapshot {
    return this.sync(now);
  }

  private sync(now: number): HintSnapshot {
    const before = this.step;
    const shimmerBefore = this.shimmer;
    const idle = now - this.last;
    if (this.player === 'brandon') {
      const byAttempt = Math.min(3, this.attempts) as 0 | 1 | 2 | 3;
      const byTime: 0 | 1 = idle >= 30_000 ? 1 : 0;
      this.step = Math.max(this.step, byAttempt, byTime) as 0 | 1 | 2 | 3;
    } else {
      if (idle >= 8_000 && this.step === 0) this.shimmer = true;
      const byAttempt = Math.min(3, this.attempts) as 0 | 1 | 2 | 3;
      let byTime: 0 | 1 | 2 | 3 = 0;
      if (idle >= 35_000) byTime = 3;
      else if (idle >= 25_000) byTime = 2;
      else if (idle >= 15_000) byTime = 1;
      this.step = Math.max(this.step, byAttempt, byTime) as 0 | 1 | 2 | 3;
    }
    return {
      step: this.step,
      shimmer: this.shimmer,
      attempts: this.attempts,
      changed: this.step !== before || this.shimmer !== shimmerBefore,
    };
  }

  /** Exposed for tests that want to assert the card was shown. */
  get shown(): number {
    return this.shownAt;
  }
}
