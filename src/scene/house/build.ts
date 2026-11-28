import { Box3, Group, Quaternion, Vector3, type Scene } from 'three';
import type { LockId } from '../../game/types';
import { Character } from '../../characters/Character';
import { cheerFor, steffiPoseForLock } from '../../characters/director';
import { loadFigureModels } from '../../characters/loadFigures';
import { buildBird } from '../../characters/presets/bird';
import { PALETTE, woodMaterial } from '../materials';
import { addBox, contactBlob } from '../props/kit';
import { addBackdrop } from './backdrop';
import { buildDoor, type DoorRig } from './door';
import { addEntryway } from './entryway';
import { DOOR } from './layout';
import { addPorch } from './porch';
import { addLivingRoom } from './room-living';

export interface GlowSpots {
  lamp: [number, number, number];
  lantern: [number, number, number];
  sconce: [number, number, number];
  window: [number, number, number];
}

export interface House {
  root: Group;
  /** Dollhouse only. The sky dome stays on `root` so the camera can frame this box. */
  diorama: Group;
  bounds: Box3;
  door: DoorRig;
  brandon: Character;
  rae: Character;
  steffi: Character;
  bird: Group;
  glows: GlowSpots;
  /** Resolves when the TRELLIS meshes are attached, or the stand-ins are. */
  ready: Promise<void>;
  refreshBounds(): void;
  tick(t: number, dt: number): void;
  syncSparkles(locks: { id: LockId; sparkles: { by: string }[] }[]): void;
  celebrate(on: boolean): void;
}

export function buildHouse(scene: Scene): House {
  const root = new Group();
  root.name = 'house';
  scene.add(root);
  const diorama = new Group();
  diorama.name = 'diorama';
  root.add(diorama);

  addBox(diorama, 8.8, 0.36, 4.7, PALETTE.woodDark, 0.05, -0.18, 0.12, {
    receive: true,
    cast: true,
    mat: woodMaterial(),
  });

  addBackdrop(root);
  const living = addLivingRoom(diorama);
  const entry = addEntryway(diorama);
  const door = buildDoor();
  door.root.position.set(DOOR.x, 0, DOOR.z);
  door.root.rotation.y = DOOR.rotY;
  diorama.add(door.root);
  const porch = addPorch(diorama);

  const brandon = new Character('brandon');
  // Left front of the rug, clear of the lamp and the coffee table. 3/4 to camera.
  brandon.rig.root.position.set(-3.22, 0, 1.02);
  brandon.rig.root.rotation.y = -0.42;
  diorama.add(brandon.rig.root);
  contactBlob(diorama, 0.38, -3.22, 1.02);

  const rae = new Character('rae');
  // Right front of the rug, in front of the table so it cannot hide her.
  rae.rig.root.position.set(-1.78, 0, 0.82);
  rae.rig.root.rotation.y = -0.95;
  diorama.add(rae.rig.root);
  contactBlob(diorama, 0.26, -1.78, 0.82);

  root.updateMatrixWorld(true);
  const outward = new Vector3(0, 0, 1).applyQuaternion(
    door.porthole.getWorldQuaternion(new Quaternion()),
  );
  const hole = door.porthole.getWorldPosition(new Vector3());
  const steffi = new Character('steffi');
  // Beside the door, on the porch, so the locks stay clear and both
  // the window and the overview camera can see a 3/4 of her face.
  const side = new Vector3(outward.z, 0, -outward.x);
  const sx = hole.x + outward.x * 0.98 + side.x * 0.4;
  const sz = hole.z + outward.z * 0.98 + side.z * 0.4;
  steffi.rig.root.position.set(sx, 0, sz);
  const toDoor = new Vector3(hole.x - sx, 0, hole.z - sz).normalize();
  const toCam = new Vector3(-6.3 - sx, 0, 12.8 - sz).normalize();
  const face = toDoor.clone().multiplyScalar(0.42).add(toCam.multiplyScalar(0.72)).normalize();
  const yaw = Math.atan2(face.x, face.z);
  steffi.rig.root.rotation.y = yaw;
  // Overview: 3/4 toward the camera. Porthole beat: she turns to the window.
  steffi.rig.root.userData.restYaw = yaw;
  steffi.rig.root.userData.doorYaw = Math.atan2(toDoor.x, toDoor.z);
  diorama.add(steffi.rig.root);
  contactBlob(diorama, 0.4, steffi.rig.root.position.x, steffi.rig.root.position.z);
  // TRELLIS Steffi has empty hands, so the grocery totes sit by her feet.
  const sideX = Math.cos(yaw);
  const sideZ = -Math.sin(yaw);
  const faceX = Math.sin(yaw);
  const faceZ = Math.cos(yaw);
  addBox(
    diorama,
    0.18,
    0.22,
    0.13,
    '#F3D2A6',
    sx + sideX * 0.22 + faceX * 0.05,
    0.11,
    sz + sideZ * 0.22 + faceZ * 0.05,
    { cast: true, rotY: yaw + 0.25 },
  );
  addBox(
    diorama,
    0.15,
    0.17,
    0.12,
    '#F6B6C2',
    sx - sideX * 0.18 + faceX * 0.02,
    0.085,
    sz - sideZ * 0.18 + faceZ * 0.02,
    { cast: true, rotY: yaw - 0.4 },
  );

  const bird = buildBird();
  bird.position.set(2.55, 0.62, 1.55);
  diorama.add(bird);

  diorama.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(diorama);

  const ready = new Promise<void>((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      brandon.useFallback();
      rae.useFallback();
      steffi.useFallback();
      resolve();
    }, 8000);
    void loadFigureModels().then((models) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (!models) {
        brandon.useFallback();
        rae.useFallback();
        steffi.useFallback();
      } else {
        brandon.mount(models.brandon);
        rae.mount(models.rae);
        steffi.mount(models.steffi);
      }
      resolve();
    });
  });

  let birdBase = 0.62;
  return {
    root,
    diorama,
    bounds,
    door,
    brandon,
    rae,
    steffi,
    bird,
    glows: {
      lamp: living.lamp,
      lantern: porch.lantern,
      sconce: entry.sconce,
      window: living.window,
    },
    ready,
    refreshBounds() {
      diorama.updateMatrixWorld(true);
      bounds.makeEmpty();
      bounds.setFromObject(diorama);
    },
    tick(t, dt) {
      brandon.tick(t);
      rae.tick(t);
      steffi.tick(t);
      door.update(dt);
      bird.position.y = birdBase + Math.sin(t * 2) * 0.03;
      bird.rotation.y = Math.sin(t * 0.6) * 0.4;
    },
    syncSparkles(locks) {
      for (const lock of locks) door.setSparkles(lock.id, lock.sparkles);
    },
    celebrate(on) {
      door.swing(on);
      if (on) {
        steffi.play('cheer', 4);
        rae.play(cheerFor('rae'), 2);
        brandon.play(cheerFor('brandon'), 2);
        birdBase = 1.05;
      }
    },
  };
}

export function steffiBeatPose(lockIndex: number) {
  return steffiPoseForLock(lockIndex);
}
