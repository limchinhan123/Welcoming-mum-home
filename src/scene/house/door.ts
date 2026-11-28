import {
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Path,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import type { LockId } from '../../game/types';
import { PALETTE, brassMat, glassMat, stdMat, uniqueStd } from '../materials';
import { archShape, boxGeo } from '../props/kit';

export interface LockRig {
  id: LockId;
  group: Group;
  body: Group;
  sockets: Object3D[];
  falling: boolean;
}

export interface DoorRig {
  root: Group;
  hinge: Group;
  porthole: Object3D;
  locks: Record<LockId, LockRig>;
  setSparkles(id: LockId, sparkles: { by: string }[]): void;
  pop(id: LockId): void;
  swing(open: boolean): void;
  update(dt: number): void;
}

const ORDER: LockId[] = ['chain', 'topBolt', 'bottomBolt', 'shape', 'knob'];

function lockIcon(id: LockId): Object3D {
  const brass = brassMat();
  const g = new Group();
  g.position.z = 0.04;
  if (id === 'chain') {
    const a = new Mesh(new TorusGeometry(0.055, 0.016, 8, 16), brass);
    a.position.set(-0.04, 0.02, 0);
    const b = new Mesh(new TorusGeometry(0.055, 0.016, 8, 16), brass);
    b.position.set(0.04, -0.02, 0);
    g.add(a, b);
  } else if (id === 'topBolt') {
    const bar = new Mesh(boxGeo(0.22, 0.045, 0.03, 0.012), brass);
    const head = new Mesh(boxGeo(0.05, 0.09, 0.035, 0.012), brass);
    head.position.x = -0.09;
    g.add(bar, head);
  } else if (id === 'bottomBolt') {
    const bar = new Mesh(boxGeo(0.045, 0.2, 0.03, 0.012), brass);
    const head = new Mesh(boxGeo(0.1, 0.045, 0.035, 0.012), brass);
    head.position.y = 0.08;
    g.add(bar, head);
  } else if (id === 'shape') {
    const dot = new Mesh(new SphereGeometry(0.038, 12, 8), uniqueStd(PALETTE.ink, 0.45, 0.1));
    dot.position.set(-0.1, 0.02, 0);
    const star = new Group();
    for (let i = 0; i < 5; i++) {
      const arm = new Mesh(boxGeo(0.022, 0.07, 0.02, 0.006), uniqueStd(PALETTE.butter, 0.4, 0.15));
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      arm.position.set(Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0);
      arm.rotation.z = a + Math.PI / 2;
      star.add(arm);
    }
    const heart = new Group();
    const lobe = new SphereGeometry(0.026, 8, 6);
    const l = new Mesh(lobe, uniqueStd(PALETTE.strawberry, 0.45, 0.05));
    l.position.set(-0.016, 0.014, 0);
    const r = l.clone();
    r.position.x = 0.016;
    const tip = new Mesh(
      new ConeGeometry(0.034, 0.05, 8),
      uniqueStd(PALETTE.strawberry, 0.45, 0.05),
    );
    tip.position.y = -0.016;
    tip.rotation.z = Math.PI;
    heart.add(l, r, tip);
    heart.position.set(0.1, 0.02, 0);
    g.add(dot, star, heart);
  } else {
    const knob = new Mesh(new SphereGeometry(0.07, 16, 12), brass);
    const neck = new Mesh(new CylinderGeometry(0.028, 0.028, 0.04, 10), brass);
    neck.rotation.x = Math.PI / 2;
    neck.position.z = -0.02;
    g.add(knob, neck);
  }
  return g;
}

export function buildDoor(): DoorRig {
  const root = new Group();
  root.name = 'door';

  const frame = new Mesh(
    new ExtrudeGeometry(archShape(1.28, 2.12, 0.64), {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 14,
    }),
    stdMat(PALETTE.cream2, 0.9),
  );
  frame.position.set(0, 0, -0.08);
  frame.receiveShadow = true;
  root.add(frame);

  const hinge = new Group();
  hinge.position.set(-0.52, 0, 0);
  root.add(hinge);

  const panelShape = archShape(1.08, 1.98, 0.54);
  const windowHole = new Path();
  windowHole.absarc(0, 1, 0.21, 0, Math.PI * 2, true);
  panelShape.holes.push(windowHole);
  const panel = new Mesh(
    new ExtrudeGeometry(panelShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2,
      curveSegments: 16,
    }),
    stdMat('#8FB59A', 0.82),
  );
  panel.position.set(0.52, 0, 0);
  panel.castShadow = true;
  panel.receiveShadow = true;
  hinge.add(panel);

  const rail = new Mesh(new TorusGeometry(0.26, 0.032, 8, 28), brassMat());
  rail.position.set(0.52, 1.0, 0.09);
  hinge.add(rail);
  const glass = glassMat();
  glass.color.set('#FFF6EC');
  glass.emissive.set('#FFD8B0');
  glass.emissiveIntensity = 0.06;
  glass.opacity = 0.1;
  glass.depthWrite = false;
  const pane = new Mesh(new CircleGeometry(0.22, 24), glass);
  pane.position.set(0.52, 1.0, 0.1);
  hinge.add(pane);

  const porthole = new Object3D();
  porthole.name = 'porthole';
  porthole.position.set(0.52, 1.0, 0.16);
  hinge.add(porthole);

  for (const y of [0.4, 1.05, 1.6]) {
    const pin = new Mesh(new CylinderGeometry(0.035, 0.035, 0.16, 10), brassMat());
    pin.position.set(0.04, y, 0.08);
    pin.castShadow = true;
    hinge.add(pin);
  }

  const spots: Record<LockId, [number, number]> = {
    chain: [-0.36, 0.48],
    topBolt: [0.36, 1.52],
    bottomBolt: [-0.36, 0.28],
    shape: [0.0, 0.5],
    knob: [0.36, 0.3],
  };
  const plateSize: Record<LockId, [number, number]> = {
    chain: [0.36, 0.2],
    topBolt: [0.38, 0.2],
    bottomBolt: [0.22, 0.32],
    shape: [0.4, 0.2],
    knob: [0.22, 0.22],
  };

  const locks = {} as Record<LockId, LockRig>;
  const socketSlots: Object3D[] = [];
  for (const id of ORDER) {
    const [x, y] = spots[id];
    const [pw, ph] = plateSize[id];
    const group = new Group();
    group.position.set(0.52 + x, y, 0.1);
    const body = new Group();
    const plate = new Mesh(boxGeo(pw, ph, 0.045, 0.04), brassMat());
    plate.castShadow = true;
    body.add(plate);
    body.add(lockIcon(id));
    group.add(body);
    const sockets: Object3D[] = [];
    for (let i = 0; i < 4; i++) {
      const sock = new Object3D();
      sock.position.set(-0.09 + i * 0.06, -ph * 0.5 - 0.04, 0.02);
      group.add(sock);
      sockets.push(sock);
      socketSlots.push(sock);
    }
    hinge.add(group);
    locks[id] = { id, group, body, sockets, falling: false };
  }

  const socketMesh = new InstancedMesh(
    new TorusGeometry(0.02, 0.007, 6, 10),
    new MeshBasicMaterial({ color: '#ffffff' }),
    socketSlots.length,
  );
  const socketOf = new Map<Object3D, number>();
  hinge.updateMatrixWorld(true);
  const invHinge = new Matrix4().copy(hinge.matrixWorld).invert();
  const brass = new Color(PALETTE.brass);
  socketSlots.forEach((sock, i) => {
    socketMesh.setMatrixAt(i, sock.matrixWorld.clone().premultiply(invHinge));
    socketMesh.setColorAt(i, brass);
    socketOf.set(sock, i);
  });
  socketMesh.instanceMatrix.needsUpdate = true;
  if (socketMesh.instanceColor) socketMesh.instanceColor.needsUpdate = true;
  socketMesh.userData.noMerge = true;
  hinge.add(socketMesh);
  const spark = new Color();

  const api: DoorRig = {
    root,
    hinge,
    porthole,
    locks,
    setSparkles(id, sparkles) {
      const lock = locks[id];
      lock.sockets.forEach((sock, i) => {
        const idx = socketOf.get(sock);
        if (idx === undefined) return;
        const sp = sparkles[i];
        if (!sp) spark.set(PALETTE.brass);
        else if (sp.by === 'brandon') spark.set(PALETTE.blueberry);
        else if (sp.by === 'team') spark.set(PALETTE.butter);
        else spark.set(PALETTE.strawberry);
        socketMesh.setColorAt(idx, spark);
      });
      if (socketMesh.instanceColor) socketMesh.instanceColor.needsUpdate = true;
    },
    pop(id) {
      locks[id].falling = true;
    },
    swing(open) {
      hinge.userData.target = open ? -1.15 : 0;
    },
    update(dt) {
      const target = (hinge.userData.target as number | undefined) ?? 0;
      hinge.rotation.y += (target - hinge.rotation.y) * Math.min(1, dt * 3);
      for (const id of ORDER) {
        const lock = locks[id];
        if (!lock.falling) continue;
        lock.body.position.y -= dt * 1.8;
        lock.body.rotation.z += dt * 6;
        lock.body.position.x += dt * 0.25;
        lock.body.position.z += dt * 0.7;
        if (lock.body.position.y < -1.4) lock.falling = false;
      }
    },
  };
  return api;
}
