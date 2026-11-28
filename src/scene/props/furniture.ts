import {
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  Object3D,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three';
import {
  PALETTE,
  fabricMat,
  feltMat,
  ginghamTexture,
  stdMat,
  uniqueStd,
  woodMaterial,
} from '../materials';
import { addBox, addCyl, boxGeo, contactBlob, emissiveMat } from './kit';

let rugGeo: ExtrudeGeometry | null = null;

function scallopRug(): ExtrudeGeometry {
  if (rugGeo) return rugGeo;
  const s = new Shape();
  const bumps = 14;
  const steps = bumps * 10;
  const radius = 1.15;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wob = 0.9 + 0.1 * Math.cos(a * bumps);
    const x = Math.cos(a) * radius * wob;
    const y = Math.sin(a) * radius * wob;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  rugGeo = new ExtrudeGeometry(s, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 2,
  });
  rugGeo.rotateX(-Math.PI / 2);
  return rugGeo;
}

const bookDummy = new Object3D();
const bookTint = new Color();

let bellGeo: LatheGeometry | null = null;

function scallopBell(): LatheGeometry {
  if (bellGeo) return bellGeo;
  const pts: Vector2[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = -0.02 + t * 0.16;
    const flare = Math.sin(t * Math.PI);
    const lip = 0.012 * Math.sin(t * Math.PI * 5);
    pts.push(new Vector2(Math.max(0.03, 0.05 + flare * 0.1 + lip), y));
  }
  bellGeo = new LatheGeometry(pts, 16);
  return bellGeo;
}

export function addLivingFurniture(parent: Group): {
  lampLightPos: [number, number, number];
  pendant: [number, number, number];
} {
  const rug = new Mesh(scallopRug(), fabricMat('#F4E4D4'));
  rug.position.set(-0.28, 0.02, -0.02);
  rug.scale.setScalar(0.7);
  rug.receiveShadow = true;
  parent.add(rug);

  const sofa = new Group();
  addBox(sofa, 1.45, 0.36, 0.62, PALETTE.sage, 0, 0.26, 0, {
    cast: true,
    mat: feltMat(PALETTE.sage),
  });
  addBox(sofa, 1.45, 0.42, 0.16, PALETTE.sageDark, 0, 0.52, -0.22, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  addBox(sofa, 0.16, 0.4, 0.62, PALETTE.sageDark, -0.7, 0.36, 0, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  addBox(sofa, 0.16, 0.4, 0.62, PALETTE.sageDark, 0.7, 0.36, 0, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  cushion(sofa, -0.38, 0.48, 0.04, PALETTE.cream2);
  cushion(sofa, 0.02, 0.5, 0.02, PALETTE.blush);
  cushion(sofa, 0.4, 0.48, 0.05, PALETTE.rose);
  const throwMat = uniqueStd('#ffffff', 0.92, 0);
  throwMat.map = ginghamTexture('#F8D5D2', '#FFF6EE');
  addBox(sofa, 0.62, 0.045, 0.4, PALETTE.blush, 0.12, 0.46, 0.14, { mat: throwMat, cast: true });
  sofa.add(plushPenguin(-0.42, 0.56, 0.08));
  sofa.add(plushBunny(0.42, 0.56, 0.06));
  sofa.position.set(-0.32, 0, -0.4);
  parent.add(sofa);
  contactBlob(parent, 0.7, -0.32, -0.4);

  parent.add(plushPig(-1.15, 0.02, 0.22));
  parent.add(plushKitty(0.55, 0.02, 0.28));

  const table = new Group();
  addCyl(table, 0.32, 0.05, PALETTE.wood, 0, 0.3, 0, { mat: woodMaterial(), radiusTop: 0.32 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    addCyl(table, 0.03, 0.26, PALETTE.woodDark, Math.cos(a) * 0.16, 0.13, Math.sin(a) * 0.16);
  }
  table.add(teapot(-0.08, 0.38, 0.02));
  table.add(pie(0.12, 0.34, 0.02));
  table.position.set(0.22, 0, 0.12);
  parent.add(table);
  contactBlob(parent, 0.32, 0.22, 0.12);

  const shelf = new Group();
  addBox(shelf, 0.5, 1.15, 0.24, PALETTE.wood, 0, 0.58, 0, { cast: true, mat: woodMaterial() });
  addChunkyBooks(shelf);
  tinyHouse(shelf, 0.02, 1.12, 0.02);
  shelf.position.set(-1.08, 0, -0.58);
  parent.add(shelf);
  contactBlob(parent, 0.26, -1.08, -0.58);

  const lampAt: [number, number, number] = [-1.18, 0.92, 0.02];
  const lamp = new Group();
  addCyl(lamp, 0.1, 0.05, PALETTE.woodDark, 0, 0.03, 0);
  addCyl(lamp, 0.028, 0.72, PALETTE.wood, 0, 0.4, 0);
  const shade = new Mesh(scallopBell(), emissiveMat('#FFE2B8', 1.5));
  shade.position.set(0, 0.78, 0);
  shade.castShadow = false;
  lamp.add(shade);
  lamp.position.set(lampAt[0], 0, lampAt[2]);
  parent.add(lamp);
  contactBlob(parent, 0.16, lampAt[0], lampAt[2]);

  const pendantAt: [number, number, number] = [-0.28, 1.58, -0.12];
  const pendant = new Group();
  addCyl(pendant, 0.01, 0.28, PALETTE.woodDark, 0, 0.16, 0);
  const bell = new Mesh(scallopBell(), emissiveMat('#FFE7C2', 1.25));
  bell.position.set(0, -0.02, 0);
  bell.castShadow = false;
  pendant.add(bell);
  pendant.position.set(pendantAt[0], pendantAt[1], pendantAt[2]);
  parent.add(pendant);

  addBasket(parent, -1.18, 0.42);
  addFloorCushion(parent, 0.62, 0.18);

  return { lampLightPos: lampAt, pendant: [pendantAt[0], pendantAt[1] - 0.08, pendantAt[2]] };
}

function addChunkyBooks(shelf: Group): void {
  const colors = [
    PALETTE.strawberry,
    PALETTE.butter,
    PALETTE.sage,
    PALETTE.hydrangea,
    PALETTE.blueberry,
    PALETTE.rose,
    PALETTE.blush,
  ];
  const mesh = new InstancedMesh(boxGeo(0.07, 0.2, 0.16, 0.008), stdMat('#ffffff', 0.88), 15);
  mesh.castShadow = true;
  let n = 0;
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 5; i++) {
      const h = 0.18 + ((i + row) % 3) * 0.045;
      bookDummy.position.set(-0.16 + i * 0.08, 0.16 + row * 0.36, 0.02);
      bookDummy.rotation.set(0, (i % 2) * 0.04, 0);
      bookDummy.scale.set(1, h / 0.2, 1);
      bookDummy.updateMatrix();
      mesh.setMatrixAt(n, bookDummy.matrix);
      bookTint.set(colors[(i + row) % colors.length]!);
      mesh.setColorAt(n, bookTint);
      n += 1;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  shelf.add(mesh);
}

function tinyHouse(parent: Group, x: number, y: number, z: number): void {
  addBox(parent, 0.12, 0.1, 0.1, PALETTE.cream, x, y, z, { cast: true });
  const roof = new Mesh(new ConeGeometry(0.09, 0.07, 4), stdMat(PALETTE.sageDark, 0.86));
  roof.position.set(x, y + 0.08, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  parent.add(roof);
}

function pie(x: number, y: number, z: number): Group {
  const g = new Group();
  const tin = new Mesh(new CylinderGeometry(0.1, 0.09, 0.045, 14), stdMat(PALETTE.wood, 0.7));
  tin.castShadow = true;
  const top = new Mesh(new SphereGeometry(0.09, 12, 8), stdMat('#E7B07A', 0.7));
  top.scale.set(1, 0.35, 1);
  top.position.y = 0.03;
  g.add(tin, top);
  g.position.set(x, y, z);
  return g;
}

function addBasket(parent: Group, x: number, z: number): void {
  const g = new Group();
  addCyl(g, 0.14, 0.12, PALETTE.wood, 0, 0.08, 0, { radiusTop: 0.16, mat: woodMaterial() });
  const yarnColors = [PALETTE.blush, PALETTE.sage, PALETTE.butter];
  yarnColors.forEach((color, i) => {
    const ball = new Mesh(new SphereGeometry(0.045, 10, 8), feltMat(color));
    ball.position.set((i - 1) * 0.06, 0.15, 0.01);
    ball.castShadow = true;
    g.add(ball);
  });
  const needle = addCyl(g, 0.006, 0.22, PALETTE.woodDark, 0.04, 0.16, 0.04);
  needle.rotation.z = 0.8;
  needle.rotation.x = 0.4;
  g.position.set(x, 0, z);
  parent.add(g);
  contactBlob(parent, 0.16, x, z);
}

function addFloorCushion(parent: Group, x: number, z: number): void {
  const puff = new Mesh(new SphereGeometry(0.16, 14, 10), feltMat(PALETTE.blush));
  puff.scale.set(1.15, 0.38, 1.05);
  puff.position.set(x, 0.07, z);
  puff.castShadow = true;
  parent.add(puff);
  const button = new Mesh(new SphereGeometry(0.025, 8, 6), feltMat(PALETTE.rose));
  button.position.set(x, 0.12, z + 0.02);
  parent.add(button);
}

function cushion(parent: Group, x: number, y: number, z: number, color: string): void {
  const m = new Mesh(new SphereGeometry(0.16, 14, 10), feltMat(color));
  m.scale.set(1.35, 0.55, 0.95);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
}

function teapot(x: number, y: number, z: number): Group {
  const g = new Group();
  const body = new Mesh(new SphereGeometry(0.09, 14, 10), stdMat(PALETTE.cream, 0.45, 0.05));
  body.scale.set(1, 0.85, 1);
  body.castShadow = true;
  const lid = new Mesh(new SphereGeometry(0.05, 10, 8), stdMat(PALETTE.cream2, 0.45));
  lid.position.y = 0.07;
  const knob = new Mesh(new SphereGeometry(0.018, 8, 6), stdMat(PALETTE.blush, 0.5));
  knob.position.y = 0.12;
  const spout = new Mesh(new ConeGeometry(0.03, 0.1, 8), stdMat(PALETTE.cream, 0.45));
  spout.rotation.z = -Math.PI / 2.4;
  spout.position.set(0.1, 0.02, 0);
  const handle = new Mesh(new TorusGeometry(0.045, 0.012, 6, 12), stdMat(PALETTE.cream2, 0.5));
  handle.position.set(-0.07, 0.02, 0);
  g.add(body, lid, knob, spout, handle);
  g.position.set(x, y, z);
  return g;
}

function ball(color: string, r: number, x: number, y: number, z: number): Mesh {
  const m = new Mesh(new SphereGeometry(r, 14, 10), feltMat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function plushPenguin(x: number, y: number, z: number): Group {
  const g = new Group();
  g.add(ball('#2C2628', 0.12, 0, 0.1, 0));
  const belly = ball(PALETTE.cream, 0.075, 0, 0.08, 0.06);
  belly.scale.set(0.85, 1.05, 0.45);
  g.add(belly);
  g.add(ball('#2C2628', 0.075, 0, 0.22, 0));
  const beak = new Mesh(new ConeGeometry(0.028, 0.05, 7), feltMat(PALETTE.butter));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.21, 0.07);
  g.add(beak);
  g.add(ball(PALETTE.cream, 0.016, -0.028, 0.24, 0.06));
  g.add(ball(PALETTE.cream, 0.016, 0.028, 0.24, 0.06));
  g.position.set(x, y, z);
  return g;
}

function plushBunny(x: number, y: number, z: number): Group {
  const g = new Group();
  g.add(ball(PALETTE.cream, 0.11, 0, 0.1, 0));
  const earL = ball(PALETTE.cream, 0.032, -0.045, 0.26, 0);
  earL.scale.set(0.65, 2.2, 0.55);
  const earR = earL.clone();
  earR.position.x = 0.045;
  g.add(earL, earR);
  g.add(ball(PALETTE.blush, 0.014, -0.045, 0.26, 0.012));
  g.add(ball(PALETTE.blush, 0.014, 0.045, 0.26, 0.012));
  g.add(ball('#3A3032', 0.012, -0.032, 0.12, 0.09));
  g.add(ball('#3A3032', 0.012, 0.032, 0.12, 0.09));
  g.position.set(x, y, z);
  return g;
}

/** Round front-facing pig. Snout, smile, and side ears — not a side-profile cartoon. */
function plushPig(x: number, y: number, z: number): Group {
  const g = new Group();
  g.add(ball('#F3C2C4', 0.14, 0, 0.14, 0));
  const snout = ball('#E7A8AE', 0.05, 0, 0.12, 0.11);
  snout.scale.set(1.2, 0.85, 0.6);
  g.add(snout);
  g.add(ball('#C9848E', 0.012, -0.02, 0.12, 0.14));
  g.add(ball('#C9848E', 0.012, 0.02, 0.12, 0.14));
  const earL = ball('#F3C2C4', 0.045, -0.1, 0.24, 0);
  earL.scale.set(0.7, 1, 0.4);
  earL.rotation.z = 0.5;
  const earR = earL.clone();
  earR.position.x = 0.1;
  earR.rotation.z = -0.5;
  g.add(earL, earR);
  g.add(ball('#3A3032', 0.014, -0.04, 0.18, 0.1));
  g.add(ball('#3A3032', 0.014, 0.04, 0.18, 0.1));
  const smile = new Mesh(new TorusGeometry(0.03, 0.006, 6, 10, Math.PI), feltMat('#C9848E'));
  smile.position.set(0, 0.08, 0.12);
  smile.rotation.x = 0.2;
  g.add(smile);
  const tail = new Mesh(new TorusGeometry(0.03, 0.01, 6, 10), feltMat('#F3C2C4'));
  tail.position.set(0, 0.12, -0.1);
  g.add(tail);
  g.position.set(x, y, z);
  return g;
}

/** White kitty with a chin bow and a smile. Not a no-mouth ear-bow cat. */
function plushKitty(x: number, y: number, z: number): Group {
  const g = new Group();
  g.add(ball('#FFF8F2', 0.11, 0, 0.12, 0));
  const ear = new Mesh(new ConeGeometry(0.045, 0.08, 4), feltMat('#FFF8F2'));
  ear.position.set(-0.055, 0.24, 0);
  const earR = ear.clone();
  earR.position.x = 0.055;
  const inner = new Mesh(new ConeGeometry(0.022, 0.04, 4), feltMat(PALETTE.blush));
  inner.position.set(-0.055, 0.23, 0.02);
  const innerR = inner.clone();
  innerR.position.x = 0.055;
  g.add(ear, earR, inner, innerR);
  g.add(ball('#3A3032', 0.014, -0.035, 0.14, 0.09));
  g.add(ball('#3A3032', 0.014, 0.035, 0.14, 0.09));
  const nose = ball(PALETTE.strawberry, 0.012, 0, 0.11, 0.1);
  g.add(nose);
  const smile = new Mesh(new TorusGeometry(0.02, 0.004, 5, 8, Math.PI), feltMat('#C9848E'));
  smile.position.set(0, 0.085, 0.1);
  g.add(smile);
  const bow = new Mesh(new SphereGeometry(0.028, 8, 6), feltMat(PALETTE.strawberry));
  bow.scale.set(1.8, 0.7, 0.5);
  bow.position.set(0, 0.04, 0.1);
  const knot = new Mesh(new SphereGeometry(0.012, 6, 5), feltMat(PALETTE.rose));
  knot.position.set(0, 0.04, 0.12);
  g.add(bow, knot);
  g.position.set(x, y, z);
  return g;
}
