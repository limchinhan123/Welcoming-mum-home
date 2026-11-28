import {
  BackSide,
  CanvasTexture,
  CircleGeometry,
  Mesh,
  type Group,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { PALETTE, feltMat, markSrgb, stdMat } from '../materials';

function skyTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, '#D9C6EE');
  grd.addColorStop(0.38, '#F3C3D4');
  grd.addColorStop(0.62, '#F8C9A4');
  grd.addColorStop(1, '#F6D7B4');
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255, 246, 240, 0.55)';
  const puffs: [number, number, number, number][] = [
    [80, 150, 70, 28],
    [150, 140, 50, 20],
    [300, 120, 90, 32],
    [380, 150, 60, 22],
    [220, 180, 70, 24],
    [430, 200, 50, 18],
  ];
  for (const [x, y, rx, ry] of puffs) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  return markSrgb(new CanvasTexture(c)) as CanvasTexture;
}

function cutout(kind: 'tree' | 'house' | 'blossom'): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 128, 160);
  if (kind === 'house') {
    g.fillStyle = '#F6E6D4';
    g.fillRect(28, 70, 72, 70);
    g.fillStyle = '#E7A0A8';
    g.beginPath();
    g.moveTo(18, 74);
    g.lineTo(64, 28);
    g.lineTo(110, 74);
    g.fill();
    g.fillStyle = '#F6D98A';
    g.fillRect(40, 92, 16, 18);
    g.fillRect(72, 92, 16, 18);
    g.fillStyle = '#8FB394';
    g.fillRect(54, 108, 18, 32);
  } else if (kind === 'blossom') {
    g.fillStyle = '#8D6A45';
    g.fillRect(58, 90, 12, 60);
    g.fillStyle = '#F4B7C0';
    g.beginPath();
    g.arc(64, 70, 36, 0, Math.PI * 2);
    g.arc(40, 88, 22, 0, Math.PI * 2);
    g.arc(90, 86, 22, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = '#8D6A45';
    g.fillRect(58, 100, 12, 52);
    g.fillStyle = '#8EAE90';
    g.beginPath();
    g.arc(64, 78, 40, 0, Math.PI * 2);
    g.arc(38, 96, 26, 0, Math.PI * 2);
    g.arc(92, 98, 24, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = markSrgb(tex).colorSpace;
  return tex;
}

const cardMats = new Map<string, MeshBasicMaterial>();

function cardMaterial(kind: 'tree' | 'house' | 'blossom'): MeshBasicMaterial {
  let mat = cardMats.get(kind);
  if (!mat) {
    mat = new MeshBasicMaterial({ map: cutout(kind), transparent: true, depthWrite: false });
    cardMats.set(kind, mat);
  }
  return mat;
}

function card(
  parent: Group,
  kind: 'tree' | 'house' | 'blossom',
  x: number,
  z: number,
  s: number,
): void {
  const mesh = new Mesh(new PlaneGeometry(0.9 * s, 1.15 * s), cardMaterial(kind));
  mesh.position.set(x, 0.55 * s, z);
  parent.add(mesh);
}

/** Neighbour houses and trees. Parent these on the backdrop so they don't widen the camera box. */
export function addGardenCards(parent: Group): void {
  card(parent, 'house', 2.45, 0.15, 0.78);
  card(parent, 'tree', 2.62, -0.55, 1.05);
  card(parent, 'house', 0.85, -1.35, 0.62);
  card(parent, 'tree', -2.05, -0.45, 1.05);
}

export function addBackdrop(parent: Group): void {
  const sky = new Mesh(
    new SphereGeometry(40, 28, 18),
    new MeshBasicMaterial({ map: skyTexture(), side: BackSide }),
  );
  sky.frustumCulled = false;
  parent.add(sky);

  const yard = new Mesh(new CircleGeometry(1.05, 24), stdMat('#C5D6B0', 1));
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(1.65, -0.08, 0.72);
  yard.receiveShadow = true;
  parent.add(yard);
  addGardenCards(parent);

  const flower = new SphereGeometry(0.04, 6, 5);
  const pink = feltMat(PALETTE.blush);
  const white = feltMat(PALETTE.cream);
  for (let i = 0; i < 6; i++) {
    const m = new Mesh(flower, i % 2 ? pink : white);
    m.position.set(1.85 + (i % 3) * 0.16, -0.05, 0.95 + (i % 2) * 0.14);
    parent.add(m);
  }

  const cloudMat = new MeshBasicMaterial({ color: '#FFF6F0', transparent: true, opacity: 0.9 });
  for (const [x, y, z, s] of [
    [-6.5, 3.4, -8, 1.6],
    [-1.5, 4.1, -10, 2],
    [3.4, 3.6, -9, 1.5],
    [7, 4, -8, 1.8],
  ] as const) {
    const cloud = new Mesh(new SphereGeometry(0.55, 12, 8), cloudMat);
    cloud.scale.set(s * 1.8, s * 0.55, s);
    cloud.position.set(x, y, z);
    parent.add(cloud);
  }
}
