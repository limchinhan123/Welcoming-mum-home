import { InstancedMesh, Object3D, type Group } from 'three';
import { PALETTE, stdMat, woodMaterial } from '../materials';
import { addBox, addCyl, boxGeo, emissiveMat } from '../props/kit';
import { addBlossom, addHydrangea } from '../props/plants';
import { DOOR, PORCH_X1, PORCH_Z1, WALL_H } from './layout';

const dummy = new Object3D();

export function addPorch(parent: Group): { lantern: [number, number, number] } {
  const x0 = DOOR.x + 0.28;
  const deckW = PORCH_X1 - x0;
  const deckD = PORCH_Z1 - 0.05;
  const boards = Math.max(4, Math.floor(deckW / 0.18));
  const geo = boxGeo(0.14, 0.028, deckD, 0.004);
  const deck = new InstancedMesh(geo, woodMaterial(), boards);
  deck.castShadow = true;
  deck.receiveShadow = true;
  for (let i = 0; i < boards; i++) {
    const x = x0 + 0.1 + (i + 0.5) * (deckW / boards);
    dummy.position.set(x, 0.02, 0.5);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    deck.setMatrixAt(i, dummy.matrix);
  }
  deck.instanceMatrix.needsUpdate = true;
  parent.add(deck);

  const railZ = PORCH_Z1 - 0.04;
  for (let i = 0; i < 4; i++) {
    const x = x0 + 0.15 + i * 0.32;
    addCyl(parent, 0.035, 0.46, PALETTE.cream, x, 0.28, railZ);
  }
  addBox(parent, deckW - 0.1, 0.045, 0.045, PALETTE.cream2, (x0 + PORCH_X1) / 2, 0.5, railZ, {
    mat: stdMat(PALETTE.cream2, 0.8),
  });
  addCyl(parent, 0.05, 1.35, PALETTE.cream, PORCH_X1 - 0.08, 0.7, 0.35);
  addCyl(parent, 0.05, 1.35, PALETTE.cream, PORCH_X1 - 0.08, 0.7, railZ);
  addBox(
    parent,
    0.05,
    0.045,
    railZ - 0.2,
    PALETTE.cream2,
    PORCH_X1 - 0.08,
    0.95,
    (railZ + 0.35) / 2,
    {
      mat: stdMat(PALETTE.cream2, 0.8),
    },
  );

  const lanternAt: [number, number, number] = [1.92, 1.48, 0.48];
  addCyl(
    parent,
    0.01,
    WALL_H - lanternAt[1],
    PALETTE.woodDark,
    lanternAt[0],
    (WALL_H + lanternAt[1]) / 2 + 0.15,
    lanternAt[2],
  );
  addBox(parent, 0.16, 0.22, 0.16, PALETTE.butter, lanternAt[0], lanternAt[1], lanternAt[2], {
    mat: emissiveMat('#FFC98A', 0.7),
    cast: false,
  });
  addCyl(parent, 0.09, 0.035, PALETTE.brass, lanternAt[0], lanternAt[1] + 0.13, lanternAt[2]);

  addHydrangea(parent, 1.95, 0.82, PALETTE.hydrangea);
  addHydrangea(parent, 1.58, 0.9, PALETTE.blush);
  addBlossom(parent, 2.02, 0.62);

  const stones = new InstancedMesh(
    boxGeo(0.22, 0.035, 0.16, 0.04),
    stdMat(PALETTE.plaster, 0.95),
    4,
  );
  stones.receiveShadow = true;
  const spots: [number, number][] = [
    [1.45, 1.02],
    [1.68, 1.1],
    [1.9, 1.02],
    [2.08, 1.1],
  ];
  spots.forEach(([x, z], i) => {
    dummy.position.set(x, 0.01, z);
    dummy.rotation.set(0, i * 0.4, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);
  });
  stones.instanceMatrix.needsUpdate = true;
  parent.add(stones);

  for (let i = 0; i < 5; i++) {
    addCyl(
      parent,
      0.08,
      0.06,
      i % 2 ? PALETTE.sageLight : PALETTE.sage,
      1.7 + i * 0.1,
      0.03,
      1.08 + (i % 2) * 0.06,
      {
        cast: false,
      },
    );
  }

  return { lantern: lanternAt };
}
