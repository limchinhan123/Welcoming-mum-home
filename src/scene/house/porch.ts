import type { Group } from 'three';
import { PALETTE, woodMaterial } from '../materials';
import { addBox, addCyl, contactBlob, emissiveMat } from '../props/kit';
import { addHydrangea } from '../props/plants';

export function addPorch(parent: Group): { lantern: [number, number, number] } {
  const railZ = 1.55;
  for (let i = 0; i < 4; i++) {
    const x = 1.7 + i * 0.55;
    addCyl(parent, 0.04, 0.48, PALETTE.cream, x, 0.28, railZ);
  }
  addBox(parent, 1.8, 0.06, 0.06, PALETTE.wood, 2.5, 0.52, railZ, { mat: woodMaterial() });

  addCyl(parent, 0.055, 1.15, PALETTE.cream, 3.35, 0.58, 0.15);
  addCyl(parent, 0.055, 1.15, PALETTE.cream, 3.35, 0.58, 1.35);

  const lanternAt: [number, number, number] = [2.42, 1.16, 0.68];
  addCyl(parent, 0.012, 0.36, PALETTE.woodDark, lanternAt[0], lanternAt[1] + 0.28, lanternAt[2]);
  addBox(parent, 0.16, 0.22, 0.16, PALETTE.butter, lanternAt[0], lanternAt[1], lanternAt[2], {
    mat: emissiveMat('#FFC98A', 0.55),
    cast: false,
  });
  addCyl(parent, 0.09, 0.04, PALETTE.brass, lanternAt[0], lanternAt[1] + 0.14, lanternAt[2]);

  addHydrangea(parent, 3.35, 1.15, PALETTE.hydrangea);
  addHydrangea(parent, 2.15, 1.4, PALETTE.blush);

  const pathColors = [PALETTE.plaster, PALETTE.sageLight, PALETTE.cream2, PALETTE.blush];
  for (let i = 0; i < 4; i++) {
    addCyl(parent, 0.16, 0.04, pathColors[i]!, 2.6 + i * 0.28, 0.02, 1.9 + (i % 2) * 0.08);
  }

  contactBlob(parent, 0.35, lanternAt[0], lanternAt[2]);
  return { lantern: lanternAt };
}
