import type { Object3D } from 'three';
import type { Character } from '../characters/Character';
import type { LockId } from '../game/types';
import type { DoorRig } from './house/door';

export interface ChoreoCast {
  door: DoorRig;
  rae: Character;
  brandon: Character;
  steffi: Character;
  diorama: Object3D;
}

interface Home {
  obj: Object3D;
  x: number;
  y: number;
  z: number;
  ry: number;
}

const LOCKS: readonly LockId[] = ['chain', 'topBolt', 'bottomBolt', 'shape', 'knob'];

/** Inside the entry, where the family meets. */
const MEET = { x: 0.2, y: 0, z: 0.42 };

/**
 * Lock pops, the door swing, Steffi's hop-walk, and the group hug.
 * Moves only the public door hinge/locks and the character roots.
 */
export class DoorChoreo {
  fast = false;
  reduced = false;
  private mode: 'idle' | 'pop' | 'entry' = 'idle';
  private elapsed = 0;
  private popId: LockId | null = null;
  private homes: Home[] = [];
  private bags: Home[] = [];
  private saved = false;
  private hugged = false;

  constructor(private readonly cast: ChoreoCast) {}

  pop(id: LockId): void {
    this.mode = 'pop';
    this.popId = id;
    this.elapsed = 0;
    const lock = this.cast.door.locks[id];
    lock.falling = false;
    lock.body.position.set(0, 0, 0);
    lock.body.rotation.set(0, 0, 0);
    lock.body.scale.set(1, 1, 1);
  }

  beginEntry(): void {
    this.snapshot();
    this.mode = 'entry';
    this.elapsed = 0;
    this.hugged = false;
    this.cast.door.swing(true);
    document.body.dataset.moment = 'door';
  }

  /** Puts everyone back for another round. */
  restore(): void {
    for (const home of [...this.homes, ...this.bags]) {
      home.obj.position.set(home.x, home.y, home.z);
      home.obj.rotation.y = home.ry;
    }
    for (const id of LOCKS) {
      const lock = this.cast.door.locks[id];
      lock.body.position.set(0, 0, 0);
      lock.body.rotation.set(0, 0, 0);
      lock.body.scale.set(1, 1, 1);
      lock.falling = false;
    }
    this.cast.door.swing(false);
    this.mode = 'idle';
    this.hugged = false;
    delete document.body.dataset.moment;
  }

  tick(dt: number): void {
    if (this.mode === 'pop') this.tickPop(dt);
    else if (this.mode === 'entry') this.tickEntry(dt);
  }

  private snapshot(): void {
    if (this.saved) return;
    this.saved = true;
    const roots: Object3D[] = [
      this.cast.rae.rig.root,
      this.cast.brandon.rig.root,
      this.cast.steffi.rig.root,
    ];
    this.homes = roots.map((obj) => ({
      obj,
      x: obj.position.x,
      y: obj.position.y,
      z: obj.position.z,
      ry: obj.rotation.y,
    }));
    const steffi = this.cast.steffi.rig.root.position;
    for (const child of this.cast.diorama.children) {
      if (child === this.cast.door.root || roots.includes(child)) continue;
      const dx = child.position.x - steffi.x;
      const dz = child.position.z - steffi.z;
      if (dx * dx + dz * dz < 1.15 && child.position.y > 0.01 && child.position.y < 0.45) {
        this.bags.push({
          obj: child,
          x: child.position.x,
          y: child.position.y,
          z: child.position.z,
          ry: child.rotation.y,
        });
      }
    }
  }

  private tickPop(dt: number): void {
    const id = this.popId;
    if (!id) return;
    const dur = this.fast ? 0.28 : 1.15;
    this.elapsed += dt;
    const u = Math.min(1, this.elapsed / dur);
    const body = this.cast.door.locks[id].body;
    if (this.reduced) {
      body.position.y = -0.85;
      return;
    }
    if (id === 'chain') {
      body.rotation.z = Math.sin(u * Math.PI * 3) * 0.55;
      body.position.y = -u * 0.95;
      body.position.x = u * 0.2;
    } else if (id === 'topBolt') {
      body.position.x = Math.min(1, u / 0.55) * 0.42;
      body.position.y = -Math.max(0, u - 0.4) * 1.1;
    } else if (id === 'bottomBolt') {
      body.rotation.z = u < 0.4 ? Math.sin(u * 46) * 0.12 : 0;
      body.position.y = u < 0.4 ? Math.abs(Math.sin(u * 28)) * 0.08 : -(u - 0.4) * 1.4;
    } else if (id === 'shape') {
      const scale = 1 + Math.sin(Math.min(1, u / 0.5) * Math.PI) * 0.28;
      body.scale.set(scale, scale, scale);
      body.rotation.z = u * 5;
      body.position.y = -u * 0.75;
    } else {
      body.rotation.z = u * 2.6;
    }
  }

  private tickEntry(dt: number): void {
    const dur = this.fast ? 0.62 : 12;
    this.elapsed += dt;
    const u = Math.min(1, this.elapsed / dur);
    const steffi = this.cast.steffi.rig.root;
    const home = this.homes.find((item) => item.obj === steffi);
    if (!home) return;
    const walkU = Math.min(1, u / 0.42);
    const ease = walkU * walkU * (3 - 2 * walkU);
    steffi.position.x = home.x + (MEET.x - home.x) * ease;
    steffi.position.z = home.z + (MEET.z - home.z) * ease;
    const hopping = u < 0.42;
    steffi.position.y = hopping ? Math.abs(Math.sin(u * Math.PI * 16)) * 0.07 : 0;
    if (hopping) {
      steffi.rotation.y = Math.atan2(MEET.x - home.x, MEET.z - home.z);
    }
    const knob = this.cast.door.locks.knob.body;
    knob.rotation.z = Math.min(1, u / 0.16) * 1.7;

    // Bags stay on the porch: carried in, they hid the hug from the camera.
    if (!hopping) {
      const turn = Math.min(1, (u - 0.42) / 0.12);
      // Face the hug camera (in front, slightly left), angled toward the family.
      const face = -0.45;
      const from = Math.atan2(MEET.x - home.x, MEET.z - home.z);
      steffi.rotation.y = lerpAngle(from, face, turn);
    }

    if (u > 0.5) {
      const gather = Math.min(1, (u - 0.5) / 0.22);
      this.walkTo(this.cast.rae, MEET.x - 0.3, MEET.z + 0.2, gather);
      // Brandon stays on his side so nobody crosses behind Steffi.
      this.walkTo(this.cast.brandon, MEET.x - 0.62, MEET.z - 0.12, gather);
    }
    if (u >= 0.72 && !this.hugged) {
      this.hugged = true;
      document.body.dataset.moment = 'hug';
      // Under 1.6 s so nobody spins away from the hug.
      this.cast.rae.play('cheer', 1.5);
      this.cast.brandon.play('clap', 1.5);
      this.cast.steffi.play('cheer', 1.5);
    }
  }

  private walkTo(who: Character, x: number, z: number, gather: number): void {
    const root = who.rig.root;
    const home = this.homes.find((item) => item.obj === root);
    if (!home) return;
    root.position.x = home.x + (x - home.x) * gather;
    root.position.z = home.z + (z - home.z) * gather;
    root.position.y = gather < 1 ? Math.abs(Math.sin(gather * Math.PI * 6)) * 0.05 : 0;
    const toward = Math.atan2(MEET.x - root.position.x, MEET.z - root.position.z);
    // End facing the camera, angled a little toward the group.
    root.rotation.y = gather < 1 ? toward : lerpAngle(home.ry, toward, 0.25);
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * t;
}
