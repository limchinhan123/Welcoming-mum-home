import { Box3, Group, Quaternion, Vector3, type Scene } from 'three';
import type { LockId } from '../../game/types';
import { Character } from '../../characters/Character';
import { cheerFor, steffiPoseForLock } from '../../characters/director';
import { loadFigureModels } from '../../characters/loadFigures';
import { buildBird } from '../../characters/presets/bird';
import { mergeByMaterial } from '../merge';
import { addGroceryPile } from '../props/groceries';
import { contactBlob } from '../props/kit';
import { addBackdrop } from './backdrop';
import { buildDoor, type DoorRig } from './door';
import { addEntryway } from './entryway';
import { CAM_HINT, DOOR, DOOR_SCALE } from './layout';
import { addPorch } from './porch';
import { addLivingRoom } from './room-living';
import { addShell } from './shell';

const FIGURE_WAIT_MS = 12000;

export interface GlowSpots {
  lamp: [number, number, number];
  pendant: [number, number, number];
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

  const staticRoot = new Group();
  staticRoot.name = 'static-house';
  diorama.add(staticRoot);
  addShell(staticRoot);

  const backdrop = new Group();
  backdrop.name = 'backdrop';
  root.add(backdrop);
  addBackdrop(backdrop);

  const living = addLivingRoom(staticRoot);
  const entry = addEntryway(staticRoot);
  const door = buildDoor();
  door.root.position.set(DOOR.x, 0, DOOR.z);
  door.root.rotation.y = DOOR.rotY;
  door.root.scale.setScalar(DOOR_SCALE);
  diorama.add(door.root);
  const porch = addPorch(staticRoot);

  const brandon = new Character('brandon');
  // In front of the sofa, clear of the table, 3/4 toward the camera.
  brandon.rig.root.position.set(-0.62, 0, 0.08);
  brandon.rig.root.rotation.y = -0.25;
  diorama.add(brandon.rig.root);
  contactBlob(staticRoot, 0.28, -0.62, 0.08);

  const rae = new Character('rae');
  rae.rig.root.position.set(-0.02, 0, 0.2);
  rae.rig.root.rotation.y = -0.45;
  diorama.add(rae.rig.root);
  contactBlob(staticRoot, 0.2, -0.02, 0.2);

  root.updateMatrixWorld(true);
  const outward = new Vector3(0, 0, 1).applyQuaternion(
    door.porthole.getWorldQuaternion(new Quaternion()),
  );
  const hole = door.porthole.getWorldPosition(new Vector3());
  const steffi = new Character('steffi');
  // Beside the door, on the porch, so the locks stay clear and both
  // the window and the overview camera can see a 3/4 of her face.
  const side = new Vector3(outward.z, 0, -outward.x);
  const sx = hole.x + outward.x * 0.5 + side.x * 0.62;
  const sz = hole.z + outward.z * 0.5 + side.z * 0.62;
  steffi.rig.root.position.set(sx, 0, sz);
  const toDoor = new Vector3(hole.x - sx, 0, hole.z - sz).normalize();
  const toCam = new Vector3(CAM_HINT.x - sx, 0, CAM_HINT.z - sz).normalize();
  const face = toDoor.clone().multiplyScalar(0.42).add(toCam.multiplyScalar(0.72)).normalize();
  const yaw = Math.atan2(face.x, face.z);
  steffi.rig.root.rotation.y = yaw;
  // Overview: 3/4 toward the camera. Porthole beat: she turns to the window.
  steffi.rig.root.userData.restYaw = yaw;
  steffi.rig.root.userData.doorYaw = Math.atan2(toDoor.x, toDoor.z);
  diorama.add(steffi.rig.root);
  contactBlob(staticRoot, 0.28, steffi.rig.root.position.x, steffi.rig.root.position.z);
  // On the diorama, not the merged shell, so the walk-in can carry each bag.
  addGroceryPile(diorama, sx, sz, yaw);

  const bird = buildBird();
  bird.position.set(1.85, 0.55, 0.78);
  diorama.add(bird);

  for (const lock of Object.values(door.locks)) mergeByMaterial(lock.body);
  for (const lock of Object.values(door.locks)) {
    lock.group.traverse((obj) => {
      obj.userData.noMerge = true;
    });
  }
  mergeByMaterial(door.hinge);
  mergeByMaterial(staticRoot);
  mergeByMaterial(backdrop);
  mergeByMaterial(bird);

  diorama.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(diorama);

  // The scene opens after at most FIGURE_WAIT_MS with stand-ins if the meshes are slow. They are
  // never final: the load keeps going (with retries) and swaps in the real family when it lands.
  const mountAll = (models: NonNullable<Awaited<ReturnType<typeof loadFigureModels>>>) => {
    brandon.mount(models.brandon);
    rae.mount(models.rae);
    steffi.mount(models.steffi);
  };
  const standIns = () => {
    brandon.useFallback();
    rae.useFallback();
    steffi.useFallback();
  };
  const ready = new Promise<void>((resolve) => {
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      resolve();
    };
    const timer = window.setTimeout(() => {
      standIns();
      open();
    }, FIGURE_WAIT_MS);
    void (async () => {
      for (let attempt = 0; attempt < 6; attempt++) {
        const models = await loadFigureModels();
        if (models) {
          window.clearTimeout(timer);
          mountAll(models);
          open();
          return;
        }
        await new Promise((r) => window.setTimeout(r, 1500 * (attempt + 1)));
      }
      window.clearTimeout(timer);
      standIns();
      open();
    })();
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
      pendant: living.pendant,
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
