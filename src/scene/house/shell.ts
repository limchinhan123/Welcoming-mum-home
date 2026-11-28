import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  InstancedMesh,
  Mesh,
  Object3D,
  PlaneGeometry,
  Shape,
  type Group,
} from 'three';
import { PALETTE, floorMaterial, plasterMaterial, stdMat, woodMaterial } from '../materials';
import { addBox, boxGeo } from '../props/kit';
import {
  BACK_X1,
  EAVE_Z_BACK,
  EAVE_Z_FRONT,
  OVERHANG_Z,
  RIDGE_Z,
  CUT_Z,
  LEFT_INNER,
  LEFT_OUTER,
  PORCH_X1,
  PORCH_Z1,
  ROOF_PEAK,
  ROOF_X0,
  ROOF_X1,
  WALL_H,
  WALL_Z,
  WINDOW,
} from './layout';

const dummy = new Object3D();
const tint = new Color();

function hash(i: number): number {
  const n = Math.sin(i * 127.1 + 19.19) * 43758.5453;
  return n - Math.floor(n);
}

/** Open-front cutaway: back roof cap, thin front eave, rafters across the room. */
export function addShell(parent: Group): void {
  addFloor(parent);
  addLeftWall(parent);
  addBackWall(parent);
  addRoof(parent);
}

function addFloor(parent: Group): void {
  const x0 = LEFT_OUTER - 0.02;
  const x1 = PORCH_X1;
  const z0 = WALL_Z - 0.08;
  const z1 = PORCH_Z1;
  const w = x1 - x0;
  const d = z1 - z0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;

  const top = new Mesh(new PlaneGeometry(w, d), floorMaterial());
  top.rotation.x = -Math.PI / 2;
  top.position.set(cx, 0.004, cz);
  top.receiveShadow = true;
  parent.add(top);

  addBox(parent, w - 0.08, 0.045, d - 0.06, PALETTE.wood, cx, -0.02, cz, {
    mat: woodMaterial(),
    receive: true,
    cast: true,
  });

  const radius = 0.1;
  const geo = new CylinderGeometry(radius, radius * 0.92, 0.11, 10);
  const mat = stdMat('#A67C52', 0.86);
  const frontCount = Math.floor(w / 0.42);
  const sideCount = Math.floor(d / 0.42);
  const logs = new InstancedMesh(geo, mat, frontCount + sideCount);
  logs.castShadow = true;
  logs.receiveShadow = true;
  const woods = ['#C4A574', '#A67C52', '#8D6A45', '#B08960'];
  let n = 0;
  for (let i = 0; i < frontCount; i++) {
    const x = x0 + 0.16 + i * (w / frontCount);
    dummy.position.set(x, -0.07, z1 + 0.02);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    logs.setMatrixAt(n, dummy.matrix);
    tint.set(woods[i % woods.length]!);
    logs.setColorAt(n, tint);
    n += 1;
  }
  for (let i = 0; i < sideCount; i++) {
    const z = z0 + 0.18 + i * (d / sideCount);
    dummy.position.set(x0 - 0.02, -0.07, z);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    logs.setMatrixAt(n, dummy.matrix);
    tint.set(woods[(i + 1) % woods.length]!);
    logs.setColorAt(n, tint);
    n += 1;
  }
  logs.instanceMatrix.needsUpdate = true;
  if (logs.instanceColor) logs.instanceColor.needsUpdate = true;
  parent.add(logs);
}

function addLeftWall(parent: Group): void {
  const z0 = WALL_Z - 0.02;
  const z1 = CUT_Z;
  const zRidge = RIDGE_Z;
  const yE = WALL_H - 0.06;
  const yP = ROOF_PEAK - 0.14;
  const shape = new Shape();
  shape.moveTo(-z0, 0);
  shape.lineTo(-z0, yE);
  shape.lineTo(-zRidge, yP);
  shape.lineTo(-z1, yE);
  shape.lineTo(-z1, 0);
  shape.closePath();
  const depth = LEFT_INNER - LEFT_OUTER;
  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(LEFT_OUTER, 0, 0);
  const wall = new Mesh(geo, plasterMaterial());
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);

  addBox(
    parent,
    depth + 0.04,
    yE * 0.98,
    0.09,
    PALETTE.woodDark,
    (LEFT_OUTER + LEFT_INNER) / 2,
    yE * 0.49,
    z1 + 0.03,
    {
      mat: woodMaterial(),
      cast: true,
    },
  );

  addBox(parent, 0.04, 0.42, z1 - z0 - 0.08, PALETTE.sage, LEFT_INNER + 0.02, 0.21, (z0 + z1) / 2, {
    mat: stdMat(PALETTE.sage, 0.92),
    receive: true,
  });
}

function addBackWall(parent: Group): void {
  const x0 = LEFT_INNER;
  const x1 = BACK_X1;
  const thick = 0.12;
  const z = WALL_Z - thick / 2;
  const winL = WINDOW.x - WINDOW.w / 2;
  const winR = WINDOW.x + WINDOW.w / 2;
  const winB = WINDOW.y - WINDOW.h / 2;
  const winT = WINDOW.y + WINDOW.h / 2;
  const plaster = plasterMaterial();
  const fullW = x1 - x0;
  const midX = (x0 + x1) / 2;

  addBox(parent, fullW, winB, thick, PALETTE.plaster, midX, winB / 2, z, {
    mat: plaster,
    receive: true,
    cast: true,
  });
  addBox(parent, fullW, WALL_H - winT, thick, PALETTE.plaster, midX, (WALL_H + winT) / 2, z, {
    mat: plaster,
    receive: true,
    cast: true,
  });
  addBox(parent, winL - x0, winT - winB, thick, PALETTE.plaster, (x0 + winL) / 2, WINDOW.y, z, {
    mat: plaster,
    receive: true,
    cast: true,
  });
  addBox(parent, x1 - winR, winT - winB, thick, PALETTE.plaster, (winR + x1) / 2, WINDOW.y, z, {
    mat: plaster,
    receive: true,
    cast: true,
  });

  addBox(parent, fullW, 0.4, 0.04, PALETTE.sage, midX, 0.2, WALL_Z + 0.02, {
    mat: stdMat(PALETTE.sage, 0.92),
    receive: true,
  });
}

function addRoof(parent: Group): void {
  const zRidge = RIDGE_Z;
  const yEave = WALL_H - 0.02;
  const yRidge = ROOF_PEAK;
  const roofW = ROOF_X1 - ROOF_X0;
  const midX = (ROOF_X0 + ROOF_X1) / 2;
  const wood = woodMaterial();

  const backRun = zRidge - EAVE_Z_BACK;
  const rise = yRidge - yEave;
  const backLen = Math.hypot(backRun, rise);
  const backAngle = Math.atan2(rise, backRun);
  const back = addBox(
    parent,
    roofW,
    0.045,
    backLen,
    PALETTE.wood,
    midX,
    (yRidge + yEave) / 2,
    (zRidge + EAVE_Z_BACK) / 2,
    { mat: wood, cast: true, receive: true },
  );
  back.rotation.x = -backAngle;

  addBox(parent, roofW, 0.07, 0.1, PALETTE.woodDark, midX, yRidge + 0.02, zRidge, {
    mat: wood,
    cast: true,
  });

  const overRun = EAVE_Z_FRONT - OVERHANG_Z;
  const overRise = 0.1;
  const overLen = Math.hypot(overRun, overRise);
  const overAngle = Math.atan2(overRise, overRun);
  const over = addBox(
    parent,
    roofW + 0.04,
    0.04,
    overLen,
    PALETTE.wood,
    midX,
    yEave + overRise / 2,
    (OVERHANG_Z + EAVE_Z_FRONT) / 2,
    { mat: wood, cast: true, receive: true },
  );
  over.rotation.x = overAngle;

  addBox(parent, roofW + 0.08, 0.09, 0.045, PALETTE.woodDark, midX, yEave - 0.02, EAVE_Z_FRONT, {
    mat: wood,
    cast: true,
  });

  addShingles(parent, {
    midX,
    midY: (yRidge + yEave) / 2,
    midZ: (zRidge + EAVE_Z_BACK) / 2,
    angle: -backAngle,
    roofW,
    len: backLen,
    alongY: -Math.sin(backAngle),
    alongZ: -Math.cos(backAngle),
    upY: Math.cos(backAngle),
    upZ: -Math.sin(backAngle),
    salt: 40,
  });
  addShingles(parent, {
    midX,
    midY: yEave + overRise / 2,
    midZ: (OVERHANG_Z + EAVE_Z_FRONT) / 2,
    angle: overAngle,
    roofW: roofW + 0.04,
    len: overLen,
    alongY: -Math.sin(overAngle),
    alongZ: Math.cos(overAngle),
    upY: Math.cos(overAngle),
    upZ: Math.sin(overAngle),
    salt: 7,
  });
  addOpenRafters(parent);
}

interface Slope {
  midX: number;
  midY: number;
  midZ: number;
  angle: number;
  roofW: number;
  len: number;
  alongY: number;
  alongZ: number;
  upY: number;
  upZ: number;
  salt: number;
}

function addShingles(parent: Group, slope: Slope): void {
  const stepX = 0.2;
  const stepV = 0.12;
  const cols = Math.max(1, Math.floor(slope.roofW / stepX));
  const rows = Math.max(1, Math.floor(slope.len / stepV));
  // Plain boxes: hundreds of instances, so a rounded box (~300 tris each) blew the
  // mobile triangle budget. At this size the bevel isn't visible anyway.
  const geo = new BoxGeometry(0.19, 0.022, 0.11);
  const mat = stdMat('#ffffff', 0.9);
  const mesh = new InstancedMesh(geo, mat, cols * rows);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const greens = ['#93B08C', '#7E9C78', '#A7C39C', '#6C9068', '#88A682'];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols - 0.5;
      const v = (r + 0.5) / rows - 0.5;
      const stagger = r % 2 === 0 ? 0 : stepX * 0.45;
      const x = slope.midX + u * slope.roofW + stagger;
      const y = slope.midY + v * slope.len * slope.alongY + 0.04 * slope.upY;
      const z = slope.midZ + v * slope.len * slope.alongZ + 0.04 * slope.upZ;
      dummy.position.set(x, y, z);
      dummy.rotation.set(slope.angle, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      tint.set(greens[Math.floor(hash(n + slope.salt) * greens.length)]!);
      mesh.setColorAt(n, tint);
      n += 1;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  parent.add(mesh);
}

/** Beams across the open ceiling, from the ridge down to the front fascia. */
function addOpenRafters(parent: Group): void {
  const xs = [-1.5, -0.95, -0.4, 0.15, 0.7, 1.25, 1.8, 2.15];
  const z0 = RIDGE_Z + 0.02;
  const z1 = EAVE_Z_FRONT + 0.04;
  const y0 = ROOF_PEAK - 0.14;
  const y1 = WALL_H - 0.1;
  const len = Math.hypot(z1 - z0, y0 - y1);
  const angle = Math.atan2(y0 - y1, z1 - z0);
  const geo = boxGeo(0.055, 0.042, len, 0.008);
  const mesh = new InstancedMesh(geo, stdMat('#6B4A30', 0.86), xs.length);
  mesh.castShadow = true;
  xs.forEach((x, i) => {
    dummy.position.set(x, (y0 + y1) / 2 - 0.03, (z0 + z1) / 2);
    dummy.rotation.set(angle, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  parent.add(mesh);
}
