/**
 * Shared dollhouse coordinates. +Z faces the overview camera, +X is the porch.
 * The door's face is local +Z. rotY ≈ −16° points that face at the front-left
 * overview lens (about 10° off-axis) so the locks read, with the porch to the right.
 */
export const DOOR = { x: 1.48, z: 0.04, rotY: -0.28 };

export const WALL_Z = -1.72;
export const WALL_H = 2.48;
