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
import { addBlossom } from '../props/plants';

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

function card(
  parent: Group,
  kind: 'tree' | 'house' | 'blossom',
  x: number,
  z: number,
  s: number,
): void {
  const mat = new MeshBasicMaterial({ map: cutout(kind), transparent: true, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(0.9 * s, 1.15 * s), mat);
  mesh.position.set(x, 0.55 * s, z);
  parent.add(mesh);
}

export function addBackdrop(parent: Group): void {
  const sky = new Mesh(
    new SphereGeometry(40, 28, 18),
    new MeshBasicMaterial({ map: skyTexture(), side: BackSide }),
  );
  sky.frustumCulled = false;
  parent.add(sky);

  const yard = new Mesh(new CircleGeometry(6.2, 40), stdMat('#C5D6B0', 1));
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = -0.24;
  yard.receiveShadow = true;
  parent.add(yard);

  const flower = new SphereGeometry(0.045, 6, 5);
  const pink = feltMat(PALETTE.blush);
  const white = feltMat(PALETTE.cream);
  for (let i = 0; i < 9; i++) {
    const m = new Mesh(flower, i % 2 ? pink : white);
    m.position.set(-2 + (i % 5) * 1.3, -0.18, 2.4 + (i % 3) * 0.35);
    parent.add(m);
  }

  card(parent, 'tree', -6.4, -2.6, 1.7);
  card(parent, 'tree', -5.1, -3.3, 1.3);
  card(parent, 'house', 6.3, -2.4, 1.5);
  card(parent, 'house', 5.2, -3.1, 1.1);
  card(parent, 'tree', 4.6, 3.4, 1.5);
  card(parent, 'house', 2.2, 3.8, 1.25);
  addBlossom(parent, 3.15, 2.55);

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
