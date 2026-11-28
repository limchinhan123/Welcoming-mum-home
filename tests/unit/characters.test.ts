import { describe, expect, it } from 'vitest';
import { Character } from '../../src/characters/Character';
import { cheerFor, steffiPoseForLock } from '../../src/characters/director';

describe('character motions', () => {
  it('keeps the cheer and porthole pose names', () => {
    expect(cheerFor('rae')).toBe('cheer');
    expect(cheerFor('brandon')).toBe('clap');
    expect(steffiPoseForLock(0)).toBe('wave');
    expect(steffiPoseForLock(1)).toBe('juggle');
    expect(steffiPoseForLock(3)).toBe('silly');
    expect(steffiPoseForLock(9)).toBe('wave');
  });

  it('plays whole-body poses on the wrapper', () => {
    const fig = new Character('steffi');
    fig.useFallback();
    fig.play('cheer', 2);
    fig.tick(0.4);
    fig.play('wave', 0.6);
    fig.tick(1.2);
    fig.setExpression('open_smile');
    expect(fig.rig.root.children.length).toBeGreaterThan(0);
  });
});
