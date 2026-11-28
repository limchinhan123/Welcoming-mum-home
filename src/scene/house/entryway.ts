import { LatheGeometry, Mesh, TorusGeometry, Vector2, type Group } from 'three';
import { PALETTE, feltMat, ginghamTexture, stdMat, uniqueStd, woodMaterial } from '../materials';
import { addBox, addCyl, contactBlob, emissiveMat } from '../props/kit';
import { DOOR, WALL_Z } from './layout';

let shadeGeo: LatheGeometry | null = null;

function sconceShade(): LatheGeometry {
  if (shadeGeo) return shadeGeo;
  const pts = [
    new Vector2(0.02, 0.06),
    new Vector2(0.05, 0.02),
    new Vector2(0.07, -0.02),
    new Vector2(0.045, -0.05),
  ];
  shadeGeo = new LatheGeometry(pts, 12);
  return shadeGeo;
}

/** Hooks, shoes, and the checkered mat in the nook left of the door. */
export function addEntryway(parent: Group): { sconce: [number, number, number] } {
  const rackX = 0.62;
  const rackZ = -0.52;
  addBox(parent, 0.52, 0.36, 0.26, PALETTE.wood, rackX, 0.22, rackZ, {
    cast: true,
    mat: woodMaterial(),
  });
  const shoes: [string, number, number, number][] = [
    [PALETTE.butter, -0.16, 0.08, 0.06],
    [PALETTE.blush, 0.0, 0.08, -0.04],
    [PALETTE.woodDark, 0.15, 0.08, 0.08],
    ['#F3E6D0', -0.08, 0.22, 0.02],
    [PALETTE.sageDark, 0.1, 0.22, -0.02],
  ];
  for (const [color, x, y, z] of shoes) {
    const shoe = addBox(parent, 0.12, 0.07, 0.16, color, rackX + x, y, rackZ + z, {
      cast: true,
    });
    shoe.rotation.y = x;
  }
  contactBlob(parent, 0.28, rackX, rackZ);

  const hookY = 1.28;
  const hookZ = WALL_Z + 0.08;
  for (const x of [0.72, 1.02]) {
    addCyl(parent, 0.012, 0.08, PALETTE.woodDark, x, hookY, hookZ);
    const peg = addCyl(parent, 0.015, 0.06, PALETTE.wood, x, hookY, hookZ + 0.04);
    peg.rotation.x = Math.PI / 2;
  }
  addHat(parent, 0.72, hookY - 0.08, hookZ + 0.08);
  addTote(parent, 1.02, hookY - 0.16, hookZ + 0.1);

  const mat = addBox(parent, 0.55, 0.02, 0.36, '#ffffff', DOOR.x, 0.02, DOOR.z + 0.42, {
    cast: false,
  });
  const gingham = uniqueStd('#ffffff', 0.95, 0);
  gingham.map = ginghamTexture('#D5E4C8', '#F7F1E6');
  mat.material = gingham;

  const sconceAt: [number, number, number] = [1.05, 1.52, WALL_Z + 0.06];
  addCyl(parent, 0.03, 0.06, PALETTE.brass, sconceAt[0], sconceAt[1], sconceAt[2]);
  const shade = new Mesh(sconceShade(), emissiveMat('#FFC48A', 0.55));
  shade.position.set(sconceAt[0], sconceAt[1] - 0.02, sconceAt[2] + 0.06);
  shade.castShadow = false;
  parent.add(shade);

  return { sconce: [sconceAt[0], sconceAt[1] - 0.04, sconceAt[2] + 0.08] };
}

function addHat(parent: Group, x: number, y: number, z: number): void {
  const brim = new Mesh(new TorusGeometry(0.09, 0.018, 6, 14), stdMat('#E6C98A', 0.8));
  brim.position.set(x, y, z);
  const crown = addCyl(parent, 0.055, 0.07, '#E6C98A', x, y + 0.04, z, { cast: true });
  void crown;
  parent.add(brim);
}

function addTote(parent: Group, x: number, y: number, z: number): void {
  addBox(parent, 0.16, 0.18, 0.06, PALETTE.cream, x, y, z, {
    mat: feltMat(PALETTE.cream2),
    cast: true,
  });
  const handle = new Mesh(new TorusGeometry(0.05, 0.008, 6, 12), stdMat(PALETTE.blush, 0.8));
  handle.position.set(x, y + 0.12, z);
  handle.scale.set(1, 0.7, 0.4);
  parent.add(handle);
  const flower = addCyl(parent, 0.02, 0.01, PALETTE.strawberry, x, y + 0.01, z + 0.04, {
    cast: false,
  });
  flower.rotation.x = Math.PI / 2;
}
