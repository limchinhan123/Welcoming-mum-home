import { describe, expect, it } from 'vitest';
import { STRINGS } from '../../src/content/strings.en';

describe('copy', () => {
  it('has no fail language', () => {
    const blob = JSON.stringify(STRINGS).toLowerCase();
    expect(blob).not.toMatch(/wrong|incorrect|game over|you lose|buzzer/);
  });
});
