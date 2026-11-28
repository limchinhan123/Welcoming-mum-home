import {
  CircleGeometry,
  ConeGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import { PALETTE, fabricMat, feltMat, ginghamTexture, stdMat, woodMaterial } from '../materials';
import { addBox, addCyl, contactBlob, emissiveMat } from './kit';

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

export function addLivingFurniture(parent: Group): { lampLightPos: [number, number, number] } {
  const rug = new Mesh(scallopRug(), fabricMat('#F4E4D4'));
  rug.position.set(-2.7, 0.02, 0.15);
  rug.receiveShadow = true;
  parent.add(rug);
  const trim = new Mesh(new CircleGeometry(1.22, 28), stdMat(PALETTE.blush, 0.95));
  trim.rotation.x = -Math.PI / 2;
  trim.position.set(-2.7, 0.012, 0.15);
  parent.add(trim);

  const sofa = new Group();
  addBox(sofa, 1.85, 0.38, 0.72, PALETTE.sage, 0, 0.28, 0, {
    cast: true,
    mat: feltMat(PALETTE.sage),
  });
  addBox(sofa, 1.85, 0.48, 0.2, PALETTE.sageDark, 0, 0.58, -0.26, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  addBox(sofa, 0.2, 0.42, 0.72, PALETTE.sageDark, -0.9, 0.4, 0, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  addBox(sofa, 0.2, 0.42, 0.72, PALETTE.sageDark, 0.9, 0.4, 0, {
    cast: true,
    mat: feltMat(PALETTE.sageDark),
  });
  cushion(sofa, -0.48, 0.52, 0.04, PALETTE.cream2);
  cushion(sofa, 0.05, 0.54, 0.02, PALETTE.blush);
  cushion(sofa, 0.5, 0.52, 0.05, PALETTE.rose);
  const throwMat = stdMat(PALETTE.blush, 0.92);
  throwMat.map = ginghamTexture('#F8D5D2', '#FFF6EE');
  throwMat.color.set('#ffffff');
  addBox(sofa, 0.7, 0.05, 0.48, PALETTE.blush, 0.15, 0.5, 0.16, { mat: throwMat, cast: true });
  sofa.add(plushPenguin(-0.55, 0.62, 0.08));
  sofa.add(plushBunny(0.55, 0.62, 0.06));
  sofa.position.set(-2.85, 0, -0.72);
  parent.add(sofa);
  contactBlob(parent, 1.05, -2.85, -0.72);

  parent.add(plushPig(-1.12, 0.02, 1.22));
  parent.add(plushKitty(-3.95, 0, 0.95));

  const table = new Group();
  addCyl(table, 0.42, 0.06, PALETTE.wood, 0, 0.36, 0, { mat: woodMaterial(), radiusTop: 0.42 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    addCyl(table, 0.035, 0.32, PALETTE.woodDark, Math.cos(a) * 0.22, 0.16, Math.sin(a) * 0.22);
  }
  table.add(teapot(0.05, 0.46, 0));
  table.position.set(-2.55, 0, 0.55);
  parent.add(table);
  contactBlob(parent, 0.48, -2.55, 0.55);

  const shelf = new Group();
  addBox(shelf, 0.55, 1.35, 0.28, PALETTE.wood, 0, 0.7, 0, { cast: true, mat: woodMaterial() });
  const bookColors = [
    PALETTE.strawberry,
    PALETTE.butter,
    PALETTE.sage,
    PALETTE.hydrangea,
    PALETTE.blueberry,
    PALETTE.rose,
    PALETTE.blush,
  ];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 5; i++) {
      const h = 0.22 + ((i + row) % 3) * 0.05;
      addBox(
        shelf,
        0.07,
        h,
        0.18,
        bookColors[(i + row) % bookColors.length]!,
        -0.18 + i * 0.09,
        0.28 + row * 0.4,
        0.02,
        { cast: true },
      );
    }
  }
  shelf.position.set(-4.15, 0, -1.05);
  parent.add(shelf);
  contactBlob(parent, 0.35, -4.15, -1.05);

  const lamp = new Group();
  addCyl(lamp, 0.12, 0.06, PALETTE.woodDark, 0, 0.04, 0);
  addCyl(lamp, 0.035, 0.85, PALETTE.wood, 0, 0.46, 0);
  const shade = addCyl(lamp, 0.16, 0.22, PALETTE.butter, 0, 0.98, 0, {
    radiusTop: 0.2,
    mat: emissiveMat('#FFE2B8', 1.6),
  });
  shade.castShadow = false;
  lamp.position.set(-3.95, 0, 0.45);
  parent.add(lamp);
  contactBlob(parent, 0.22, -3.95, 0.45);

  const pendant = new Group();
  addCyl(pendant, 0.012, 0.28, PALETTE.woodDark, 0, 0.14, 0);
  const bell = addCyl(pendant, 0.1, 0.12, PALETTE.butter, 0, -0.02, 0, {
    radiusTop: 0.16,
    mat: emissiveMat('#FFE7C2', 1.35),
  });
  bell.castShadow = false;
  pendant.position.set(-2.4, 2.15, -0.35);
  parent.add(pendant);

  return { lampLightPos: [-3.95, 1.05, 0.45] };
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
