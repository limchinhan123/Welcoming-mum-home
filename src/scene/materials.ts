import {
  CanvasTexture,
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
  type Texture,
} from 'three';

/** Palette from the brief. No default grey, no pure black or white. */
export const PALETTE = {
  cream: '#FFF8EE',
  cream2: '#F6E9D7',
  plaster: '#F3E4D2',
  sage: '#9FB394',
  sageDark: '#7E9873',
  sageLight: '#C9D6BE',
  wood: '#C4A574',
  woodDark: '#8D6A45',
  blush: '#F2B8B5',
  rose: '#E39A9F',
  strawberry: '#F28C9B',
  blueberry: '#7FA7D9',
  butter: '#F7D98B',
  skyTop: '#DCCBF0',
  skyHorizon: '#F9D9C3',
  hydrangea: '#B7A6E0',
  brass: '#C9A25A',
  ink: '#4A3B35',
  hair: '#2B2423',
  skin: '#F3CBA7',
  cheek: '#F4A6A0',
  shadowTint: '#6B4E5A',
  tee: '#F4F1EC',
  jeans: '#2E3A5C',
  silver: '#B8BCC2',
  steffiTop: '#2F2A2C',
  steffiPants: '#353033',
  lens: '#3B3033',
  tort: '#6A4632',
  bow: '#FFF8EE',
  tie: '#E98A9A',
  museHood: '#F3ECDF',
  museTee: '#F2A7B5',
  flagRed: '#E0525B',
  gold: '#C9A25A',
  boot: '#F7D98B',
  bird: '#7FA7D9',
} as const;

const stdCache = new Map<string, MeshStandardMaterial>();
const toyCache = new Map<string, MeshPhysicalMaterial>();

export function stdMat(color: string, roughness = 0.82, metalness = 0): MeshStandardMaterial {
  const key = `${color}|${roughness}|${metalness}`;
  let mat = stdCache.get(key);
  if (!mat) {
    mat = new MeshStandardMaterial({ color, roughness, metalness });
    stdCache.set(key, mat);
  }
  return mat;
}

export function uniqueStd(color: string, roughness = 0.5, metalness = 0.55): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

/** Flocked toy vinyl: soft sheen, never shiny except the glasses and brass. */
export function toyMat(color: string): MeshPhysicalMaterial {
  let mat = toyCache.get(color);
  if (!mat) {
    const base = new Color(color);
    const sheen = base.clone().lerp(new Color(PALETTE.cream), 0.25);
    mat = new MeshPhysicalMaterial({
      color: base,
      roughness: 0.9,
      metalness: 0,
      sheen: 0.6,
      sheenRoughness: 0.8,
      sheenColor: sheen,
    });
    toyCache.set(color, mat);
  }
  return mat;
}

export function metalMat(color: string, metalness = 0.7, roughness = 0.3): MeshStandardMaterial {
  return stdMat(color, roughness, metalness);
}

export function glassMat(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: PALETTE.cream,
    transparent: true,
    opacity: 0.18,
    roughness: 0.08,
    metalness: 0,
    depthWrite: false,
  });
}

export function markSrgb(tex: Texture): Texture {
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function noise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

let woodTex: CanvasTexture | null = null;

/** Honey planks: low contrast, visible seams, soft grain. Cached. */
export function woodTexture(): CanvasTexture {
  if (woodTex) return woodTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#CDB68A';
  g.fillRect(0, 0, 256, 256);
  const plank = 32;
  for (let y = 0; y < 256; y++) {
    const seam = y % plank < 2;
    if (seam) {
      g.fillStyle = 'rgba(120, 86, 52, 0.28)';
      g.fillRect(0, y, 256, 1);
    }
  }
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = i % 2 === 0 ? 'rgba(150, 110, 70, 0.12)' : 'rgba(255, 244, 220, 0.14)';
    g.lineWidth = 1;
    g.beginPath();
    const y = (i * 6.2) % 256;
    g.moveTo(0, y);
    g.bezierCurveTo(80, y + 2, 160, y - 2, 256, y + 1);
    g.stroke();
  }
  for (let k = 0; k < 90; k++) {
    const x = Math.floor(noise(k, 2) * 256);
    const y = Math.floor(noise(k, 5) * 256);
    g.fillStyle = 'rgba(110, 78, 48, 0.05)';
    g.fillRect(x, y, 2, 1);
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  woodTex = markSrgb(tex) as CanvasTexture;
  return woodTex;
}

let plasterTex: CanvasTexture | null = null;
export function plasterTexture(): CanvasTexture {
  if (plasterTex) return plasterTex;
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d')!;
  g.fillStyle = '#F7EBDD';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 700; i++) {
    const x = Math.floor(noise(i, 1) * s);
    const y = Math.floor(noise(i, 3) * s);
    const v = noise(i, 9);
    g.fillStyle = v > 0.5 ? 'rgba(255,248,238,0.35)' : 'rgba(180, 150, 120, 0.08)';
    g.fillRect(x, y, 2, 2);
  }
  plasterTex = markSrgb(new CanvasTexture(c)) as CanvasTexture;
  plasterTex.wrapS = RepeatWrapping;
  plasterTex.wrapT = RepeatWrapping;
  plasterTex.repeat.set(2, 2);
  return plasterTex;
}

let weaveTex: CanvasTexture | null = null;
export function weaveTexture(): CanvasTexture {
  if (weaveTex) return weaveTex;
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(90, 70, 60, 0.08)';
  g.lineWidth = 1;
  for (let i = 0; i < s; i += 4) {
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(s, i);
    g.moveTo(i, 0);
    g.lineTo(i, s);
    g.stroke();
  }
  weaveTex = markSrgb(new CanvasTexture(c)) as CanvasTexture;
  weaveTex.wrapS = RepeatWrapping;
  weaveTex.wrapT = RepeatWrapping;
  weaveTex.repeat.set(4, 4);
  return weaveTex;
}

let feltNrm: CanvasTexture | null = null;
export function feltNormal(): CanvasTexture {
  if (feltNrm) return feltNrm;
  const s = 96;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d')!;
  const img = g.createImageData(s, s);
  const hgt = new Float32Array(s * s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) hgt[y * s + x] = noise(x * 0.37, y * 0.37);
  }
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const hl = hgt[y * s + ((x + s - 1) % s)]!;
      const hr = hgt[y * s + ((x + 1) % s)]!;
      const hd = hgt[((y + s - 1) % s) * s + x]!;
      const hu = hgt[((y + 1) % s) * s + x]!;
      let nx = (hl - hr) * 1.6;
      let ny = (hd - hu) * 1.6;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * s + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  feltNrm = new CanvasTexture(c);
  feltNrm.colorSpace = NoColorSpace;
  feltNrm.wrapS = RepeatWrapping;
  feltNrm.wrapT = RepeatWrapping;
  return feltNrm;
}

export function ginghamTexture(a: string, b: string): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = b;
  g.fillRect(0, 0, 32, 32);
  g.fillRect(32, 32, 32, 32);
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  return markSrgb(tex) as CanvasTexture;
}

export function polkaTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#EFE6DA';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = PALETTE.ink;
  for (let y = 16; y < 128; y += 32) {
    for (let x = 16; x < 128; x += 32) {
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  return markSrgb(tex) as CanvasTexture;
}

export function pictureTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = PALETTE.cream;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = PALETTE.sage;
  g.beginPath();
  g.arc(64, 78, 36, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = PALETTE.strawberry;
  g.beginPath();
  g.arc(64, 48, 16, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = PALETTE.hydrangea;
  g.fillRect(20, 96, 88, 10);
  return markSrgb(new CanvasTexture(c)) as CanvasTexture;
}

let floorMat: MeshStandardMaterial | null = null;
/** Floor planks, more repeats than the furniture wood so the boards read. */
export function floorMaterial(): MeshStandardMaterial {
  if (!floorMat) {
    const map = woodTexture().clone();
    map.repeat.set(3.6, 5.2);
    map.needsUpdate = true;
    floorMat = new MeshStandardMaterial({
      color: '#F6E7D0',
      map,
      roughness: 0.84,
      metalness: 0,
    });
  }
  return floorMat;
}

let curtainTex: CanvasTexture | null = null;
/** Pink gingham with a few flat flowers for the window curtains. */
export function curtainTexture(): CanvasTexture {
  if (curtainTex) return curtainTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const g = c.getContext('2d')!;
  const a = '#F6C5D0';
  const b = '#FFF1F4';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? a : b;
      g.fillRect(x * 16, y * 20, 16, 20);
    }
  }
  const flowers: [number, number][] = [
    [28, 36],
    [84, 58],
    [46, 96],
    [100, 124],
    [22, 132],
  ];
  for (const [x, y] of flowers) {
    g.fillStyle = '#E07A8C';
    g.beginPath();
    g.arc(x, y, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#F3D48A';
    g.beginPath();
    g.arc(x, y, 2.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#6E9A72';
    g.beginPath();
    g.ellipse(x + 7, y + 2, 5, 2.5, 0.6, 0, Math.PI * 2);
    g.fill();
  }
  curtainTex = markSrgb(new CanvasTexture(c)) as CanvasTexture;
  curtainTex.wrapS = RepeatWrapping;
  curtainTex.wrapT = RepeatWrapping;
  return curtainTex;
}

let curtainMat: MeshStandardMaterial | null = null;
export function curtainMaterial(): MeshStandardMaterial {
  if (!curtainMat) {
    curtainMat = new MeshStandardMaterial({
      color: '#ffffff',
      map: curtainTexture(),
      roughness: 0.92,
      metalness: 0,
      side: DoubleSide,
    });
  }
  return curtainMat;
}

let woodMat: MeshStandardMaterial | null = null;
export function woodMaterial(): MeshStandardMaterial {
  if (!woodMat) {
    woodMat = new MeshStandardMaterial({
      color: '#F3E2C8',
      map: woodTexture(),
      roughness: 0.78,
      metalness: 0,
    });
  }
  return woodMat;
}

let plasterMat: MeshStandardMaterial | null = null;
export function plasterMaterial(): MeshStandardMaterial {
  if (!plasterMat) {
    plasterMat = new MeshStandardMaterial({
      color: PALETTE.plaster,
      map: plasterTexture(),
      roughness: 0.94,
      metalness: 0,
    });
  }
  return plasterMat;
}

const fabricCache = new Map<string, MeshStandardMaterial>();
export function fabricMat(color: string): MeshStandardMaterial {
  let mat = fabricCache.get(color);
  if (!mat) {
    mat = new MeshStandardMaterial({
      color,
      map: weaveTexture(),
      roughness: 0.92,
      metalness: 0,
      normalMap: feltNormal(),
      normalScale: new Vector2(0.22, 0.22),
    });
    fabricCache.set(color, mat);
  }
  return mat;
}

const feltCache = new Map<string, MeshStandardMaterial>();
/** Flocked felt for plush and upholstery. Not the character toyMat. */
export function feltMat(color: string): MeshStandardMaterial {
  let mat = feltCache.get(color);
  if (!mat) {
    mat = new MeshStandardMaterial({
      color,
      roughness: 0.94,
      metalness: 0,
      normalMap: feltNormal(),
      normalScale: new Vector2(0.4, 0.4),
    });
    feltCache.set(color, mat);
  }
  return mat;
}

let brass: MeshStandardMaterial | null = null;
export function brassMat(): MeshStandardMaterial {
  if (!brass) {
    brass = new MeshStandardMaterial({
      color: '#E6B85C',
      metalness: 0.58,
      roughness: 0.34,
      emissive: '#5A3A16',
      emissiveIntensity: 0.16,
    });
  }
  return brass;
}

export function disposeMaterialCaches(): void {
  stdCache.forEach((m) => m.dispose());
  toyCache.forEach((m) => m.dispose());
  fabricCache.forEach((m) => m.dispose());
  feltCache.forEach((m) => m.dispose());
  stdCache.clear();
  toyCache.clear();
  fabricCache.clear();
  feltCache.clear();
  woodMat?.dispose();
  plasterMat?.dispose();
  brass?.dispose();
  floorMat?.dispose();
  curtainMat?.dispose();
  woodMat = null;
  plasterMat = null;
  brass = null;
  floorMat = null;
  curtainMat = null;
}
