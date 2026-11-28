import {
  ConeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three';
import { PALETTE, feltMat, stdMat } from '../materials';
import { addBox, addCyl } from './kit';

/**
 * Four overstuffed bags around Steffi's feet. The TRELLIS mesh has empty
 * hands, so nothing is parented to a grip. Each bag is its own group so the
 * walk-in can carry it.
 */
export function addGroceryPile(parent: Group, x: number, z: number, yaw: number): void {
  // World +Z is the overview camera, so the food tops sit in front of her feet.
  const spots: { dx: number; dz: number; rot: number; kind: number }[] = [
    { dx: 0.58, dz: 0.32, rot: 0.25, kind: 0 },
    { dx: -0.6, dz: 0.26, rot: -0.35, kind: 1 },
    { dx: 0.2, dz: 0.64, rot: 0.05, kind: 2 },
    { dx: -0.24, dz: 0.66, rot: -0.12, kind: 3 },
  ];
  for (const spot of spots) {
    addBag(parent, x + spot.dx, z + spot.dz, yaw + spot.rot, spot.kind);
  }
}

let toteGeo: LatheGeometry | null = null;

/** Soft kraft/tote profile: flat bottom, belly, rolled rim. */
function toteGeometry(): LatheGeometry {
  if (toteGeo) return toteGeo;
  const pts = [
    new Vector2(0.02, 0),
    new Vector2(0.1, 0.012),
    new Vector2(0.15, 0.05),
    new Vector2(0.19, 0.14),
    new Vector2(0.22, 0.28),
    new Vector2(0.2, 0.4),
    new Vector2(0.15, 0.46),
    new Vector2(0.19, 0.5),
    new Vector2(0.22, 0.54),
    new Vector2(0.16, 0.58),
    new Vector2(0.12, 0.53),
  ];
  toteGeo = new LatheGeometry(pts, 14);
  return toteGeo;
}

let handleGeo: TorusGeometry | null = null;

function handleGeometry(): TorusGeometry {
  if (handleGeo) return handleGeo;
  handleGeo = new TorusGeometry(0.13, 0.022, 6, 12, Math.PI);
  return handleGeo;
}

function addBag(parent: Group, x: number, z: number, yaw: number, kind: number): void {
  const g = new Group();
  g.name = 'grocery-bag';
  const kraft = kind % 2 === 0;
  const color = kraft ? '#E4C091' : kind === 1 ? '#F3B7C6' : '#F6E4D2';
  const mat = kraft ? stdMat(color, 0.9) : feltMat(color);
  const body = new Mesh(toteGeometry(), mat);
  // Short and wide, so the opening and the food above it read from the overview.
  body.scale.set(1.6, 0.78, 1.22);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const rim = new Mesh(new TorusGeometry(0.2, 0.03, 7, 16), mat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.45, 1.05, 1);
  rim.position.y = 0.44;
  rim.castShadow = true;
  g.add(rim);
  for (const side of [-1, 1]) {
    const handle = new Mesh(handleGeometry(), mat);
    handle.rotation.y = Math.PI / 2;
    handle.position.set(side * 0.18, 0.44, 0);
    handle.castShadow = true;
    g.add(handle);
  }
  if (kind === 0) {
    noodleCup(g, 0.02, 0.66, 0.02);
    leek(g, -0.14, 0.72, -0.02);
  } else if (kind === 1) {
    chawanmushi(g, 0.0, 0.64, 0.02);
  } else if (kind === 2) {
    pizza(g, 0.0, 0.6, 0.0);
  } else {
    dumplings(g, -0.04, 0.58, 0.0);
    narutoPack(g, 0.14, 0.68, 0.02);
  }
  // Slightly off the floor so the walk-in can find the group.
  g.position.set(x, 0.02, z);
  g.rotation.y = yaw;
  parent.add(g);
}

function noodleCup(parent: Group, x: number, y: number, z: number): void {
  addCyl(parent, 0.11, 0.3, PALETTE.cream, x, y, z, { cast: true });
  addCyl(parent, 0.116, 0.09, '#E23B4A', x, y + 0.02, z, { cast: false });
  addCyl(parent, 0.118, 0.035, '#F4E6C8', x, y + 0.16, z, { cast: false });
  for (let i = 0; i < 5; i++) {
    const strand = addCyl(parent, 0.016, 0.2, PALETTE.butter, x + (i - 2) * 0.032, y + 0.22, z, {
      cast: false,
    });
    strand.rotation.z = (i - 2) * 0.28;
    strand.rotation.x = i % 2 === 0 ? 0.2 : -0.15;
  }
}

function chawanmushi(parent: Group, x: number, y: number, z: number): void {
  addCyl(parent, 0.13, 0.18, '#F3E2C4', x, y, z, { cast: true });
  addCyl(parent, 0.14, 0.035, '#C4A574', x, y + 0.11, z, { cast: true });
  const knob = new Mesh(new SphereGeometry(0.032, 8, 6), stdMat(PALETTE.blush, 0.7));
  knob.position.set(x, y + 0.15, z);
  knob.castShadow = true;
  parent.add(knob);
}

function pizza(parent: Group, x: number, y: number, z: number): void {
  addBox(parent, 0.38, 0.07, 0.34, '#E4C091', x, y, z, {
    mat: stdMat('#E4C091', 0.86),
    cast: true,
  });
  addBox(parent, 0.34, 0.02, 0.3, '#F2D2A2', x, y + 0.045, z, {
    mat: stdMat('#F2D2A2', 0.86),
    cast: false,
  });
  const slice = new Mesh(new ConeGeometry(0.13, 0.24, 3), stdMat('#F0C36A', 0.86));
  slice.rotation.z = Math.PI / 2.15;
  slice.rotation.y = 0.5;
  slice.position.set(x + 0.02, y + 0.16, z + 0.05);
  slice.castShadow = true;
  parent.add(slice);
  for (const [px, pz] of [
    [0.04, 0.02],
    [-0.02, 0.06],
    [0.08, 0.07],
  ] as const) {
    const pep = new Mesh(new SphereGeometry(0.028, 8, 6), stdMat('#D64545', 0.86));
    pep.scale.set(1, 0.45, 1);
    pep.position.set(x + px, y + 0.2, z + pz);
    parent.add(pep);
  }
}

function dumplings(parent: Group, x: number, y: number, z: number): void {
  addCyl(parent, 0.15, 0.07, '#D7B48A', x, y, z, { mat: stdMat('#D7B48A', 0.86), cast: true });
  addCyl(parent, 0.155, 0.02, PALETTE.woodDark, x, y + 0.045, z, { cast: true });
  for (let i = 0; i < 3; i++) {
    const dump = new Mesh(new SphereGeometry(0.07, 10, 8), feltMat(PALETTE.cream));
    dump.scale.set(1.2, 0.62, 0.82);
    dump.position.set(x + (i - 1) * 0.1, y + 0.12, z);
    dump.rotation.z = (i - 1) * 0.2;
    dump.castShadow = true;
    parent.add(dump);
  }
}

function narutoPack(parent: Group, x: number, y: number, z: number): void {
  addBox(parent, 0.18, 0.26, 0.07, '#F7D5DE', x, y, z, {
    mat: stdMat('#F7D5DE', 0.86),
    cast: true,
  });
  const swirl = new Mesh(new TorusGeometry(0.06, 0.018, 6, 16), stdMat('#F08AA8', 0.86));
  swirl.position.set(x, y + 0.02, z + 0.05);
  parent.add(swirl);
  const hole = new Mesh(new SphereGeometry(0.02, 6, 5), stdMat(PALETTE.cream, 0.86));
  hole.position.set(x, y + 0.02, z + 0.06);
  parent.add(hole);
}

function leek(parent: Group, x: number, y: number, z: number): void {
  const white = addCyl(parent, 0.04, 0.28, '#F4F0E4', x, y, z, { cast: true });
  white.rotation.z = 0.4;
  white.rotation.x = 0.15;
  const green = addCyl(parent, 0.038, 0.26, PALETTE.sageDark, x - 0.06, y + 0.2, z, { cast: true });
  green.rotation.z = 0.55;
  const leaf = addCyl(parent, 0.028, 0.16, '#6E9464', x - 0.1, y + 0.32, z + 0.02, { cast: true });
  leaf.rotation.z = 0.7;
}
