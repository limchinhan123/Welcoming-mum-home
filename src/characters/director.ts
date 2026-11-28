import type { PoseName } from './poses';

/** Steffi's porthole beat, one mood per lock before the knob. */
export function steffiPoseForLock(index: number): PoseName {
  const poses: PoseName[] = ['wave', 'juggle', 'wave', 'silly'];
  return poses[index] ?? 'wave';
}

export function cheerFor(player: 'rae' | 'brandon'): PoseName {
  return player === 'rae' ? 'cheer' : 'clap';
}
