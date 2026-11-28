import { CircleGeometry, Group, Mesh, SphereGeometry } from 'three';
import { PALETTE, feltMat } from '../materials';
import { addCyl, contactBlob } from './kit';

export function addMonstera(parent: Group, x: number, z: number): void {
  const g = new Group();
  addCyl(g, 0.16, 0.22, PALETTE.cream, 0, 0.12, 0, { radiusTop: 0.18 });
  addCyl(g, 0.03, 0.42, PALETTE.sageDark, 0, 0.38, 0);
  const leaf = new CircleGeometry(0.22, 10);
  const mat = feltMat(PALETTE.sage);
  const spots: [number, number, number, number, number][] = [
    [0.16, 0.62, 0.04, 1, 0.4],
    [-0.18, 0.78, 0.02, 0.85, -0.5],
    [0.04, 0.95, -0.02, 0.7, 0.2],
    [0.2, 0.48, 0.08, 0.62, 0.8],
    [-0.08, 0.55, 0.1, 0.55, -0.9],
  ];
  for (const [lx, ly, lz, s, rot] of spots) {
    const m = new Mesh(leaf, mat);
    m.position.set(lx, ly, lz);
    m.scale.set(s, s * 0.72, 1);
    m.rotation.y = rot;
    m.rotation.x = -0.4;
    m.castShadow = true;
    g.add(m);
  }
  g.position.set(x, 0, z);
  parent.add(g);
  contactBlob(parent, 0.22, x, z);
}

export function addPothos(parent: Group, x: number, y: number, z: number): void {
  const g = new Group();
  addCyl(g, 0.1, 0.12, PALETTE.cream, 0, 0.02, 0, { radiusTop: 0.12 });
  const leaf = new SphereGeometry(0.06, 8, 6);
  const mat = feltMat(PALETTE.sageLight);
  for (let i = 0; i < 7; i++) {
    const m = new Mesh(leaf, mat);
    m.position.set(Math.sin(i) * 0.08, -0.05 - i * 0.07, 0.04 + (i % 2) * 0.04);
    m.scale.set(1, 0.7, 0.45);
    g.add(m);
  }
  g.position.set(x, y, z);
  parent.add(g);
}

export function addHydrangea(parent: Group, x: number, z: number, color: string): void {
  const g = new Group();
  addCyl(g, 0.16, 0.2, PALETTE.cream2, 0, 0.1, 0, { radiusTop: 0.18 });
  const bloom = new SphereGeometry(0.07, 8, 6);
  const mat = feltMat(color);
  for (let i = 0; i < 8; i++) {
    const m = new Mesh(bloom, mat);
    const a = (i / 8) * Math.PI * 2;
    m.position.set(Math.cos(a) * 0.09, 0.32 + (i % 3) * 0.04, Math.sin(a) * 0.09);
    g.add(m);
  }
  g.position.set(x, 0, z);
  parent.add(g);
  contactBlob(parent, 0.2, x, z);
}

/** Pink blossom tree behind the porch. */
export function addBlossom(parent: Group, x: number, z: number): void {
  const g = new Group();
  addCyl(g, 0.06, 0.7, PALETTE.woodDark, 0, 0.35, 0);
  const puff = new SphereGeometry(0.28, 12, 10);
  const mat = feltMat(PALETTE.blush);
  const bits: [number, number, number, number][] = [
    [0, 0.95, 0, 1],
    [0.22, 0.8, 0.08, 0.75],
    [-0.2, 0.78, -0.05, 0.7],
    [0.05, 1.15, 0.1, 0.65],
  ];
  for (const [lx, ly, lz, s] of bits) {
    const m = new Mesh(puff, mat);
    m.position.set(lx, ly, lz);
    m.scale.setScalar(s);
    m.castShadow = true;
    g.add(m);
  }
  const flower = new SphereGeometry(0.05, 6, 5);
  const pink = feltMat(PALETTE.strawberry);
  for (let i = 0; i < 6; i++) {
    const m = new Mesh(flower, pink);
    m.position.set(Math.sin(i) * 0.2, 0.9 + (i % 3) * 0.12, Math.cos(i) * 0.12);
    g.add(m);
  }
  g.position.set(x, 0, z);
  parent.add(g);
  contactBlob(parent, 0.3, x, z);
}
