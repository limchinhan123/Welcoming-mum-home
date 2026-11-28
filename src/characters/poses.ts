export type PoseName =
  | 'idle'
  | 'cheer'
  | 'clap'
  | 'wave'
  | 'juggle'
  | 'thumbsUp'
  | 'silly'
  | 'think';

export type JointRot = Partial<
  Record<'shoulderL' | 'shoulderR' | 'head' | 'spine' | 'hipL' | 'hipR', [number, number, number]>
>;

/** Joint euler offsets in radians, applied on top of the built rest pose (arms down). */
export const POSES: Record<PoseName, JointRot> = {
  idle: {},
  cheer: { shoulderL: [0.2, 0, 2.4], shoulderR: [0.2, 0, -2.4] },
  clap: { shoulderL: [0.8, 0.2, 1.15], shoulderR: [0.8, -0.2, -1.15] },
  wave: { shoulderR: [0.3, 0, -2.5], head: [0, 0.15, 0.08] },
  juggle: { shoulderL: [0.4, 0, 1.7], shoulderR: [-0.2, 0, -1.9] },
  thumbsUp: { shoulderL: [0.9, 0.2, 0.8] },
  silly: { head: [0.25, 0, 0.2], shoulderL: [0.2, 0, 0.6] },
  think: { shoulderL: [1.1, 0.3, 0.5], head: [0.15, -0.2, 0] },
};
