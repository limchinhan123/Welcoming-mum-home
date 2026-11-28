import type { Group } from 'three';
import { PALETTE, ginghamTexture, stdMat, woodMaterial } from '../materials';
import { addBox, addCyl, contactBlob, emissiveMat } from '../props/kit';
import { WALL_Z } from './layout';

export function addEntryway(parent: Group): { sconce: [number, number, number] } {
  const rack = addBox(parent, 0.85, 0.42, 0.32, PALETTE.wood, 0.15, 0.28, -1.15, {
    cast: true,
    mat: woodMaterial(),
  });
  void rack;
  const shoes: [string, number, number][] = [
    [PALETTE.butter, -0.18, 0.12],
    [PALETTE.blush, 0.02, 0.12],
    [PALETTE.sage, 0.22, 0.1],
    ['#F2E2C8', -0.1, 0.28],
    [PALETTE.woodDark, 0.14, 0.28],
  ];
  for (const [color, x, y] of shoes) {
    const shoe = addBox(parent, 0.14, 0.08, 0.2, color, 0.15 + x, y, -1.05, { cast: true });
    shoe.rotation.y = x * 0.4;
  }
  contactBlob(parent, 0.4, 0.15, -1.15);

  const mat = addBox(parent, 0.7, 0.025, 0.42, PALETTE.sageLight, 1.35, 0.03, 0.55, {
    cast: false,
  });
  const gingham = stdMat('#ffffff', 0.95);
  gingham.map = ginghamTexture('#E7F0DE', '#F7EFE4');
  mat.material = gingham;

  const sconceAt: [number, number, number] = [0.35, 1.72, WALL_Z + 0.16];
  addCyl(parent, 0.04, 0.08, PALETTE.brass, sconceAt[0], sconceAt[1], sconceAt[2]);
  const shade = addCyl(
    parent,
    0.07,
    0.1,
    PALETTE.butter,
    sconceAt[0],
    sconceAt[1] - 0.08,
    sconceAt[2] + 0.04,
    {
      radiusTop: 0.1,
      mat: emissiveMat('#FFC48A', 0.42),
      cast: false,
    },
  );
  shade.castShadow = false;

  return { sconce: [sconceAt[0], sconceAt[1] - 0.05, sconceAt[2] + 0.1] };
}
