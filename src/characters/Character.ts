import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
} from 'three';
import type { PoseName } from './poses';

export type FigureId = 'brandon' | 'rae' | 'steffi';

const HEIGHT: Record<FigureId, number> = {
  brandon: 1.5,
  steffi: 1.425,
  rae: 0.93,
};

/**
 * A static TRELLIS mesh on a wrapper. Poses are whole-body motions
 * (bob, squash, tilt, hop, spin) so the old pose names still work.
 */
export class Character {
  readonly id: FigureId;
  readonly height: number;
  /** Scene code parents and aims this group. */
  readonly rig: { root: Group };
  private readonly pivot = new Group();
  private pose: PoseName = 'idle';
  private poseUntil = 0;
  private hop = 0;
  private spin = 0;
  private spinning = false;
  private mounted = false;
  private fallback: Group | null = null;
  private readonly phase: number;

  constructor(id: FigureId) {
    this.id = id;
    this.height = HEIGHT[id];
    this.phase = id === 'rae' ? 1.3 : id === 'steffi' ? 2.2 : 0.2;
    const root = new Group();
    root.name = id;
    root.add(this.pivot);
    this.rig = { root };
  }

  /** 'real' once the TRELLIS mesh is on, 'placeholder' while the stand-in shows, 'none' before either. */
  get kind(): 'real' | 'placeholder' | 'none' {
    if (this.fallback) return 'placeholder';
    return this.mounted ? 'real' : 'none';
  }

  /** Mounts the real mesh. A late arrival replaces the stand-in, so a slow load never sticks. */
  mount(model: Group): void {
    if (this.mounted && !this.fallback) return;
    if (this.fallback) {
      this.pivot.remove(this.fallback);
      this.fallback.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          (mesh.material as MeshStandardMaterial).dispose();
        }
      });
      this.fallback = null;
    }
    this.mounted = true;
    this.pivot.add(model);
    if (this.id === 'rae') this.pivot.add(museLabel(this.height));
  }

  /** Soft stand-in if the GLB never arrives. */
  useFallback(): void {
    if (this.mounted) return;
    this.mounted = true;
    const skin = new MeshStandardMaterial({ color: '#F3C7B0', roughness: 0.82, metalness: 0 });
    const body = new Mesh(new SphereGeometry(this.height * 0.16, 14, 10), skin);
    body.scale.set(1, 1.35, 0.85);
    body.position.y = this.height * 0.4;
    body.castShadow = true;
    body.receiveShadow = false;
    const head = new Mesh(new SphereGeometry(this.height * 0.14, 14, 10), skin);
    head.position.y = this.height * 0.74;
    head.castShadow = true;
    head.receiveShadow = false;
    const stand = new Group();
    stand.add(body, head);
    this.fallback = stand;
    this.pivot.add(stand);
  }

  /** Baked faces ignore expression swaps. Kept so the beat still calls it. */
  setExpression(_expr: string): void {
    /* texture is baked */
  }

  play(pose: PoseName, seconds = 1.2): void {
    this.pose = pose;
    this.poseUntil = performance.now() + seconds * 1000;
    this.spinning = seconds >= 1.6 && (pose === 'cheer' || pose === 'clap');
    if (pose === 'cheer' || pose === 'clap') this.hop = 1;
  }

  tick(t: number): void {
    if (this.pose !== 'idle' && performance.now() > this.poseUntil) {
      this.pose = 'idle';
      this.spinning = false;
    }
    const bob = Math.sin(t * 2.5 + this.phase) * 0.012 * this.height;
    const breathe = 1 + Math.sin(t * 1.7 + this.phase) * 0.018;
    let hopY = 0;
    if (this.hop > 0) {
      hopY = Math.sin(this.hop * Math.PI) * 0.09 * this.height;
      this.hop = Math.max(0, this.hop - 0.045);
    }
    let tilt = Math.sin(t * 0.75 + this.phase) * 0.04;
    if (this.pose === 'wave' || this.pose === 'juggle' || this.pose === 'silly') {
      tilt = Math.sin(t * 9) * 0.16;
    } else if (this.pose === 'think' || this.pose === 'thumbsUp') {
      tilt = Math.sin(t * 2.4) * 0.08;
    }
    if (this.spinning) this.spin += 0.09;
    else if (Math.abs(this.spin) > 0.001) {
      const goal = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2;
      this.spin += (goal - this.spin) * 0.14;
    }
    this.pivot.position.y = bob + hopY;
    const thin = 1 - (breathe - 1) * 0.45;
    this.pivot.scale.set(thin, breathe, thin);
    this.pivot.rotation.z = tilt;
    this.pivot.rotation.y = this.spin;
  }
}

/** Muse's shirt word is garbled in the bake, so a small plane carries it. */
function museLabel(height: number): Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const g = canvas.getContext('2d');
  if (!g) return new Mesh();
  g.clearRect(0, 0, 256, 160);
  g.fillStyle = '#F2A7B5';
  g.beginPath();
  g.roundRect(4, 4, 248, 152, 26);
  g.fill();
  g.fillStyle = '#FFFFFF';
  g.font = '700 64px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Muse', 128, 62);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const mesh = new Mesh(
    new PlaneGeometry(height * 0.24, height * 0.15),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  );
  // Sits on the red shirt and covers the garbled bake underneath the word.
  mesh.position.set(0, height * 0.36, height * 0.32);
  mesh.renderOrder = 2;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.name = 'muse-label';
  return mesh;
}
