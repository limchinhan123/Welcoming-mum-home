import { Box3, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import type { Object3D } from 'three';
import { DOOR, DOOR_SCALE } from './house/layout';

export type ShotName =
  | 'overview'
  | 'doorClose'
  | 'porthole'
  | 'titleOrbit'
  | 'porchWide'
  | 'portraitMobile'
  | 'hug';

interface Shot {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/** In front of the scaled door, off the porch side so the lens misses Steffi. */
function doorCloseShot(): Shot {
  const faceX = Math.sin(DOOR.rotY);
  const faceZ = Math.cos(DOOR.rotY);
  const sideX = -faceZ;
  const sideZ = faceX;
  const dist = 2.35;
  const y = 0.95 * DOOR_SCALE + 0.2;
  return {
    pos: [DOOR.x + faceX * dist + sideX * 0.7, y + 0.22, DOOR.z + faceZ * dist + sideZ * 0.7],
    target: [DOOR.x - 0.02, y, DOOR.z],
    fov: 30,
  };
}

/**
 * Entry hug. 2.5–3.5 m in front of the doorway, far enough that the near
 * plane cannot meet a character (they gather around z ≈ 0.5).
 */
export function hugViewpoint(narrow: boolean): { pos: Vector3; target: Vector3; fov: number } {
  const faceX = Math.sin(DOOR.rotY);
  const faceZ = Math.cos(DOOR.rotY);
  const dist = narrow ? 3.3 : 3.35;
  // Narrow screens centre on the family; the door still fits at the right.
  const target = new Vector3(narrow ? 0.12 : 0.42, 0.95, 0.7);
  const pos = new Vector3(
    target.x + faceX * dist - 0.15,
    narrow ? 1.55 : 1.62,
    target.z + faceZ * dist,
  );
  return { pos, target, fov: narrow ? 78 : 46 };
}

const SHOTS: Record<ShotName, Shot> = {
  overview: { pos: [3.85, 4.55, 4.35], target: [0.15, 1.05, -0.15], fov: 42 },
  doorClose: doorCloseShot(),
  porthole: { pos: [0, 1.2, 0], target: [1, 0.8, 0], fov: 28 },
  titleOrbit: { pos: [3.7, 4.7, 4.5], target: [0.15, 1.1, -0.12], fov: 42 },
  porchWide: { pos: [3.6, 4.2, 4.15], target: [0.3, 1.0, -0.05], fov: 40 },
  portraitMobile: { pos: [3.55, 5.15, 4.85], target: [0.2, 1.25, -0.1], fov: 56 },
  hug: { pos: [0.2, 1.38, 3.6], target: [0.48, 0.78, 0.58], fov: 34 },
};

/** ~20° down, under the front eave, so the lens looks into the open room. */
const ELEVATION = (20 * Math.PI) / 180;
const AZIMUTH = (26 * Math.PI) / 180;

export interface FrameLimits {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface DioramaFit {
  pos: Vector3;
  target: Vector3;
  fov: number;
}

const outward = new Vector3();
const hole = new Vector3();
const mum = new Vector3();
const quat = new Quaternion();

const look = new Vector3();
const back = new Vector3();
const pan = new Vector3();
const center = new Vector3();
const target = new Vector3();
const right = new Vector3();
const up = new Vector3();
const ndc = new Vector3();
const corner = new Vector3();

/**
 * NDC rectangle the diorama must occupy.
 * Desktop solo: almost the full frame, plinth along the bottom (the card covers floor).
 * Mobile and together: the top band above the sheet / corner cards.
 */
export function frameLimits(narrow: boolean, dock: 'left' | 'both'): FrameLimits {
  // Portrait sheet is the bottom ~40vh. Let the dollhouse run a little past the
  // screen edges so the house itself, not the empty floor margin, fills ~90% width.
  if (narrow) return { x0: -1.16, x1: 1.16, y0: -0.16, y1: 0.94 };
  // Desktop cards sit on the floor. Plinth stays low so they cover boards, not walls.
  if (dock === 'both') return { x0: -0.96, x1: 0.96, y0: -0.86, y1: 0.9 };
  return { x0: -0.98, x1: 0.98, y0: -0.96, y1: 0.92 };
}

/** Place a camera so `box` lands inside `frameLimits` at a 3/4 high angle. */
export function fitDiorama(
  box: Box3,
  width: number,
  height: number,
  narrow: boolean,
  dock: 'left' | 'both',
): DioramaFit {
  const fov = 30;
  const aspect = width / Math.max(1, height);
  const lim = frameLimits(narrow, dock);
  const safeCx = (lim.x0 + lim.x1) / 2;
  const safeCy = (lim.y0 + lim.y1) / 2;
  const safeHx = (lim.x1 - lim.x0) / 2;
  const safeHy = (lim.y1 - lim.y0) / 2;

  const elev = ELEVATION;
  const az = AZIMUTH;
  const horiz = Math.cos(elev);
  look.set(Math.sin(az) * horiz, -Math.sin(elev), -Math.cos(az) * horiz).normalize();
  back.copy(look).multiplyScalar(-1);

  box.getCenter(center);
  pan.set(0, 0, 0);
  let dist = Math.max(box.getSize(ndc).length(), 4) * 1.4;
  const cam = new PerspectiveCamera(fov, aspect, 0.05, 80);
  const vFov = (fov * Math.PI) / 180;

  for (let i = 0; i < 18; i++) {
    target.copy(center).add(pan);
    cam.position.copy(target).addScaledVector(back, dist);
    cam.up.set(0, 1, 0);
    cam.fov = fov;
    cam.aspect = aspect;
    cam.lookAt(target);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();
    const bounds = projectExtents(cam, box);
    const ccx = (bounds.minX + bounds.maxX) / 2;
    const ccy = (bounds.minY + bounds.maxY) / 2;
    const hx = Math.max(0.0001, (bounds.maxX - bounds.minX) / 2);
    const hy = Math.max(0.0001, (bounds.maxY - bounds.minY) / 2);
    // Phone is width-led: the sheet already owns the bottom, so don't pull back to fit height.
    const scale = narrow ? hx / safeHx : Math.max(hx / safeHx, hy / safeHy);
    dist = Math.min(80, Math.max(2.5, dist * scale ** 0.85));
    const halfH = dist * Math.tan(vFov / 2);
    const halfW = halfH * aspect;
    // Extra vertical room (portrait) sits above the plinth, not under the sheet.
    const wantCy = safeHy - hy > 0.04 ? lim.y0 + 0.04 + hy : safeCy;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    pan.addScaledVector(right, (ccx - safeCx) * halfW * 0.8);
    pan.addScaledVector(up, (ccy - wantCy) * halfH * 0.8);
  }

  dist *= 1.035;
  target.copy(center).add(pan);
  const pos = target.clone().addScaledVector(back, dist);
  return { pos, target: target.clone(), fov };
}

export function projectExtents(
  cam: PerspectiveCamera,
  box: Box3,
): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < 8; i++) {
    corner.set(
      i & 1 ? box.max.x : box.min.x,
      i & 2 ? box.max.y : box.min.y,
      i & 4 ? box.max.z : box.min.z,
    );
    ndc.copy(corner).project(cam);
    minX = Math.min(minX, ndc.x);
    maxX = Math.max(maxX, ndc.x);
    minY = Math.min(minY, ndc.y);
    maxY = Math.max(maxY, ndc.y);
  }
  return { minX, maxX, minY, maxY };
}

export class CameraDirector {
  private shot: ShotName = 'titleOrbit';
  /** Where the lens is aimed. Post DOF tracks this. */
  readonly aim = new Vector3();
  private readonly goalPos = new Vector3();
  private readonly goalLook = new Vector3();
  private readonly box = new Box3();
  private hasBox = false;
  private cacheKey = '';
  private readonly cachePos = new Vector3();
  private readonly cacheLook = new Vector3();
  private cacheFov = 30;
  private w = 1;
  private h = 1;
  t = 0;
  parallaxX = 0;
  parallaxY = 0;
  reduced = false;
  narrow = false;
  /** Together mode parks a card in both bottom corners. */
  cardDock: 'left' | 'both' = 'left';
  anchors: { porthole?: Object3D; steffi?: Object3D } = {};

  get currentShot(): ShotName {
    return this.shot;
  }

  constructor(private readonly camera: PerspectiveCamera) {
    const first = SHOTS.titleOrbit;
    this.camera.position.set(...first.pos);
    this.aim.set(...first.target);
    this.camera.lookAt(this.aim);
  }

  /** World bounds of the dollhouse (not the sky dome). Refit on the next tick. */
  setFrame(box: Box3): void {
    this.box.copy(box);
    this.hasBox = !box.isEmpty();
    this.cacheKey = '';
  }

  set(shot: ShotName): void {
    this.shot = shot;
    const spec = this.resolve();
    const cut = shot === 'porthole' || shot === 'doorClose' || shot === 'hug' || this.reduced;
    if (cut) {
      this.camera.position.copy(spec.pos);
      this.aim.copy(spec.target);
      this.camera.lookAt(this.aim);
      this.camera.fov = spec.fov;
      this.camera.updateProjectionMatrix();
    }
    this.applyOffset();
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.narrow = w < 1024;
    this.cacheKey = '';
    this.applyOffset();
  }

  tick(dt: number): void {
    this.t += dt;
    const spec = this.resolve();
    const k = this.reduced ? 1 : 1 - Math.exp(-6 * dt);
    this.camera.position.lerp(this.goalPos.copy(spec.pos), k);
    this.aim.lerp(this.goalLook.copy(spec.target), k);
    this.camera.lookAt(this.aim);
    this.camera.fov += (spec.fov - this.camera.fov) * k;
    const near = this.shot === 'porthole' ? 0.02 : 0.08;
    if (this.camera.near !== near) this.camera.near = near;
    this.camera.updateProjectionMatrix();
    this.applyOffset();
  }

  private resolve(): { pos: Vector3; target: Vector3; fov: number } {
    const name =
      this.narrow && (this.shot === 'overview' || this.shot === 'titleOrbit')
        ? 'portraitMobile'
        : this.shot;
    if (name === 'hug') return hugViewpoint(this.narrow);
    if (name === 'porthole' && this.anchors.porthole && this.anchors.steffi) {
      this.anchors.porthole.getWorldPosition(hole);
      this.anchors.porthole.getWorldQuaternion(quat);
      outward.set(0, 0, 1).applyQuaternion(quat);
      this.anchors.steffi.getWorldPosition(mum);
      // Just inside the round opening. Further back, the door slab covers the glass.
      const pos = hole.clone().addScaledVector(outward, -0.2);
      const aim = mum.clone();
      // Head height, so the round window shows her face, shoulders, and bag tops.
      aim.y += this.narrow ? 1.02 : 1.12;
      return { pos, target: aim, fov: this.narrow ? 64 : 52 };
    }
    const framed =
      name === 'overview' ||
      name === 'titleOrbit' ||
      name === 'portraitMobile' ||
      name === 'porchWide';
    if (framed && this.hasBox && this.w > 2) {
      const base = this.baseFit();
      const yaw =
        name === 'titleOrbit' && !this.reduced
          ? Math.sin(this.t * 0.32) * 0.16
          : this.reduced
            ? 0
            : this.parallaxX * 0.04;
      const pitch = this.reduced ? 0 : this.parallaxY * 0.06;
      const dx = base.pos.x - base.target.x;
      const dz = base.pos.z - base.target.z;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const pos = new Vector3(
        base.target.x + dx * c - dz * s,
        base.pos.y + pitch,
        base.target.z + dx * s + dz * c,
      );
      return { pos, target: base.target.clone(), fov: base.fov };
    }
    const shot = SHOTS[name];
    const aim = new Vector3(...shot.target);
    const dx = shot.pos[0] - shot.target[0];
    const dz = shot.pos[2] - shot.target[2];
    const yaw =
      name === 'titleOrbit' && !this.reduced
        ? Math.sin(this.t * 0.32) * 0.22
        : this.reduced
          ? 0
          : this.parallaxX * 0.05;
    const pitch = this.reduced ? 0 : this.parallaxY * 0.03;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const pos = new Vector3(aim.x + dx * c - dz * s, shot.pos[1] + pitch, aim.z + dx * s + dz * c);
    return { pos, target: aim, fov: shot.fov };
  }

  private baseFit(): { pos: Vector3; target: Vector3; fov: number } {
    const key = `${this.w}|${this.h}|${this.narrow ? 1 : 0}|${this.cardDock}|${this.box.min.toArray()}|${this.box.max.toArray()}`;
    if (key !== this.cacheKey) {
      this.cacheKey = key;
      const fit = fitDiorama(this.box, this.w, this.h, this.narrow, this.cardDock);
      this.cachePos.copy(fit.pos);
      this.cacheLook.copy(fit.target);
      this.cacheFov = fit.fov;
    }
    return { pos: this.cachePos, target: this.cacheLook, fov: this.cacheFov };
  }

  /**
   * The fitted shots already sit in the card-safe region.
   * Unfitted fallbacks still shift the dollhouse off the bottom-left card.
   */
  private applyOffset(): void {
    const framed =
      this.shot === 'overview' ||
      this.shot === 'titleOrbit' ||
      this.shot === 'portraitMobile' ||
      this.shot === 'porchWide';
    this.camera.aspect = this.w / Math.max(1, this.h);
    if (!framed || this.w < 2 || this.hasBox) {
      this.camera.clearViewOffset();
      return;
    }
    if (this.narrow) {
      const pad = this.h * 0.36;
      this.camera.setViewOffset(this.w, this.h + pad, 0, pad, this.w, this.h);
      return;
    }
    if (this.cardDock === 'both') {
      const pad = this.h * 0.12;
      this.camera.setViewOffset(this.w, this.h + pad, 0, pad, this.w, this.h);
      return;
    }
    const fullW = this.w / 0.74;
    const pad = this.h * 0.08;
    this.camera.setViewOffset(fullW, this.h + pad, 0, pad, this.w, this.h);
  }
}
