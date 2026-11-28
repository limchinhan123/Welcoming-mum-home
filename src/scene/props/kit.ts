import type { MeshStandardMaterial, Vector3 } from 'three';
import {
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  Shape,
  type Curve,
  type Group,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, markSrgb, stdMat, uniqueStd } from '../materials';

const boxes = new Map<string, RoundedBoxGeometry>();

/** Soft-edged box. Radius is clamped so thin pieces stay valid. */
export function boxGeo(w: number, h: number, d: number, radius?: number): RoundedBoxGeometry {
  const minSide = Math.min(w, h, d);
  const want = radius ?? minSide * 0.18;
  const rr = Math.max(0.002, Math.min(want, minSide * 0.48 - 0.0001));
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${rr.toFixed(3)}`;
  let geo = boxes.get(key);
  if (!geo) {
    const segs = minSide > 0.4 ? 3 : 2;
    geo = new RoundedBoxGeometry(w, h, d, segs, rr);
    boxes.set(key, geo);
  }
  return geo;
}

export function addBox(
  parent: Group,
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  opts?: { cast?: boolean; receive?: boolean; rotY?: number; mat?: Material },
): Mesh {
  const mesh = new Mesh(boxGeo(w, h, d), opts?.mat ?? stdMat(color, 0.86));
  mesh.position.set(x, y, z);
  if (opts?.rotY) mesh.rotation.y = opts.rotY;
  mesh.castShadow = opts?.cast ?? false;
  mesh.receiveShadow = opts?.receive ?? true;
  parent.add(mesh);
  return mesh;
}

const cyls = new Map<string, CylinderGeometry>();

export function addCyl(
  parent: Group,
  radius: number,
  h: number,
  color: string,
  x: number,
  y: number,
  z: number,
  opts?: { cast?: boolean; mat?: Material; radiusTop?: number },
): Mesh {
  const rt = opts?.radiusTop ?? radius;
  const key = `${rt}|${radius}|${h}`;
  let geo = cyls.get(key);
  if (!geo) {
    geo = new CylinderGeometry(rt, radius, h, 12);
    cyls.set(key, geo);
  }
  const mesh = new Mesh(geo, opts?.mat ?? stdMat(color, 0.86));
  mesh.position.set(x, y, z);
  mesh.castShadow = opts?.cast ?? true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function roundedBox(w: number, h: number, d: number, r: number): ExtrudeGeometry {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  const geo = new ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: rr * 0.3,
    bevelSize: rr * 0.22,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.translate(0, 0, -d / 2);
  return geo;
}

export function addRounded(
  parent: Group,
  w: number,
  h: number,
  d: number,
  r: number,
  color: string,
  x: number,
  y: number,
  z: number,
  opts?: { cast?: boolean; mat?: Material },
): Mesh {
  const mesh = new Mesh(roundedBox(w, h, d, r), opts?.mat ?? stdMat(color, 0.86));
  mesh.position.set(x, y, z);
  mesh.castShadow = opts?.cast ?? true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Varying-radius tube. Used for pigtails. */
export function taperedTube(
  curve: Curve<Vector3>,
  r0: number,
  r1: number,
  tubular = 14,
  radial = 7,
): BufferGeometry {
  const frames = curve.computeFrenetFrames(tubular, false);
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const p = curve.getPointAt(t);
    const radius = r0 + (r1 - r0) * t;
    const N = frames.normals[i]!;
    const B = frames.binormals[i]!;
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cx = Math.cos(a) * radius;
      const cy = Math.sin(a) * radius;
      positions.push(
        p.x + N.x * cx + B.x * cy,
        p.y + N.y * cx + B.y * cy,
        p.z + N.z * cx + B.z * cy,
      );
    }
  }
  const row = radial + 1;
  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * row + j;
      const b = a + row;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

let blobTex: CanvasTexture | null = null;

function blobTexture(): CanvasTexture {
  if (blobTex) return blobTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grd.addColorStop(0, 'rgba(107,78,90,0.55)');
  grd.addColorStop(1, 'rgba(107,78,90,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  blobTex = markSrgb(new CanvasTexture(c)) as CanvasTexture;
  return blobTex;
}

const blobGeo = new CircleGeometry(1, 18);
const blobMat = new MeshBasicMaterial({
  map: null,
  transparent: true,
  depthWrite: false,
  color: new Color(PALETTE.shadowTint),
});

export function contactBlob(parent: Group, radius: number, x: number, z: number, y = 0.015): Mesh {
  if (!blobMat.map) blobMat.map = blobTexture();
  const mesh = new Mesh(blobGeo, blobMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(radius);
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

const glowCache = new Map<string, MeshStandardMaterial>();

export function emissiveMat(color: string, intensity = 0.7): MeshStandardMaterial {
  const key = `${color}|${intensity}`;
  let mat = glowCache.get(key);
  if (!mat) {
    mat = uniqueStd(color, 0.55, 0);
    mat.emissive = new Color(color);
    mat.emissiveIntensity = intensity;
    glowCache.set(key, mat);
  }
  return mat;
}

export function archShape(w: number, h: number, r: number): Shape {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h - r);
  s.absarc(0, h - r, r, Math.PI, 0, true);
  s.lineTo(w / 2, 0);
  s.closePath();
  return s;
}

export function pictureTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const g = c.getContext('2d')!;
  g.fillStyle = PALETTE.skyHorizon;
  g.fillRect(0, 0, 128, 96);
  g.fillStyle = PALETTE.sageLight;
  g.beginPath();
  g.arc(30, 70, 28, Math.PI, 0);
  g.fill();
  g.beginPath();
  g.arc(78, 74, 36, Math.PI, 0);
  g.fill();
  g.fillStyle = PALETTE.butter;
  g.beginPath();
  g.arc(96, 28, 12, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = PALETTE.sage;
  g.fillRect(0, 72, 128, 24);
  return markSrgb(new CanvasTexture(c)) as CanvasTexture;
}
