/**
 * Compact cutaway dollhouse. +Z faces the overview camera, +X is the porch.
 * The door's face is local +Z. rotY points that face slightly toward the
 * front-left lens so the locks read, with the porch to the right.
 */
export const DOOR = { x: 1.02, z: 0.38, rotY: -0.2 };
/** Keeps lock proportions; the arch still clears a standing adult. */
export const DOOR_SCALE = 0.8;

export const WALL_Z = -0.84;
export const WALL_H = 1.86;
/** Back cap only. A tall middle ridge was reading as a closed shed. */
export const ROOF_PEAK = 2.52;
export const LEFT_OUTER = -1.72;
export const LEFT_INNER = -1.32;
/** Left wall stops here so the cut edge reads and the room stays open. */
export const CUT_Z = 0.3;
export const FRONT_Z = 0.64;
export const BACK_X1 = 1.32;
export const PORCH_X1 = 2.18;
export const PORCH_Z1 = 1.22;
export const ROOF_X0 = -1.98;
export const ROOF_X1 = 2.26;
/** Ridge sits over the back wall. The ceiling in front of it is open rafters. */
export const RIDGE_Z = -0.58;
export const EAVE_Z_BACK = -1.12;
/** Front shingles are only the strip from here to EAVE_Z_FRONT. */
export const OVERHANG_Z = 0.7;
export const EAVE_Z_FRONT = 1.02;
export const WINDOW = { x: -0.18, y: 1.18, w: 0.92, h: 0.68 };

/** Rough overview lens, so Steffi's rest pose faces the camera. */
export const CAM_HINT = { x: -1.8, z: 4.2 };
