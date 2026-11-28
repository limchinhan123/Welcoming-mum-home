import { Box3, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  fitDiorama,
  frameLimits,
  hugViewpoint,
  projectExtents,
} from '../../src/scene/CameraDirector';

const house = new Box3(new Vector3(-4.7, -0.4, -2.4), new Vector3(4.5, 2.75, 2.6));

function ndcOf(width: number, height: number, narrow: boolean, dock: 'left' | 'both') {
  const fit = fitDiorama(house, width, height, narrow, dock);
  const cam = new PerspectiveCamera(fit.fov, width / height, 0.05, 80);
  cam.position.copy(fit.pos);
  cam.lookAt(fit.target);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return { fit, bounds: projectExtents(cam, house), lim: frameLimits(narrow, dock) };
}

describe('fitDiorama', () => {
  it('looks down about 20° from the front-left', () => {
    const { fit } = ndcOf(1280, 800, false, 'left');
    const offset = fit.pos.clone().sub(fit.target);
    const elev = Math.atan2(offset.y, Math.hypot(offset.x, offset.z));
    expect((elev * 180) / Math.PI).toBeCloseTo(20, 0);
    expect(fit.pos.x).toBeLessThan(fit.target.x);
    expect(fit.pos.z).toBeGreaterThan(fit.target.z);
  });

  it.each([
    ['1280x800', 1280, 800, false, 'left'],
    ['1440x900', 1440, 900, false, 'left'],
    ['390x844', 390, 844, true, 'left'],
  ] as const)('keeps the dollhouse inside the %s safe frame', (_name, w, h, narrow, dock) => {
    const { bounds, lim } = ndcOf(w, h, narrow, dock);
    expect(bounds.minX).toBeGreaterThanOrEqual(lim.x0 - 0.04);
    expect(bounds.maxX).toBeLessThanOrEqual(lim.x1 + 0.04);
    expect(bounds.minY).toBeGreaterThanOrEqual(lim.y0 - 0.04);
    expect(bounds.maxY).toBeLessThanOrEqual(lim.y1 + 0.04);
    expect(bounds.maxX - bounds.minX).toBeGreaterThan(1.45);
    if (!narrow) expect(bounds.maxY - bounds.minY).toBeGreaterThan(1.15);
    if (narrow) {
      expect(bounds.maxX - bounds.minX).toBeGreaterThan(2);
      expect(bounds.minY).toBeLessThan(lim.y0 + 0.2);
      expect(bounds.minY).toBeGreaterThan(-0.4);
    }
  });
});

describe('hugViewpoint', () => {
  const people = [
    new Vector3(-0.16, 1.0, 0.5),
    new Vector3(0.6, 1.2, 0.48),
    new Vector3(0.2, 1.2, 0.42),
    new Vector3(1.11, 1.25, 1.21),
  ];

  it.each([
    ['desktop', false],
    ['phone', true],
  ] as const)('frames the entry from 2.5–3.5 m on %s', (_name, narrow) => {
    const shot = hugViewpoint(narrow);
    const dist = shot.pos.distanceTo(shot.target);
    expect(dist).toBeGreaterThanOrEqual(2.5);
    expect(dist).toBeLessThanOrEqual(3.5);
    expect(shot.pos.z).toBeGreaterThan(shot.target.z + 2);
    for (const person of people) {
      expect(shot.pos.distanceTo(person)).toBeGreaterThanOrEqual(1.2);
    }
  });
});
