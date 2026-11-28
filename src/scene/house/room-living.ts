import { ExtrudeGeometry, Mesh, PlaneGeometry, Shape, type Group } from 'three';
import {
  PALETTE,
  glassMat,
  pictureTexture,
  plasterMaterial,
  stdMat,
  uniqueStd,
  woodMaterial,
} from '../materials';
import { addLivingFurniture } from '../props/furniture';
import { addBox, addCyl } from '../props/kit';
import { addMonstera, addPothos } from '../props/plants';
import { WALL_H, WALL_Z } from './layout';

let flagGeo: ExtrudeGeometry | null = null;

function flagGeometry(): ExtrudeGeometry {
  if (flagGeo) return flagGeo;
  const s = new Shape();
  s.moveTo(-0.08, 0);
  s.lineTo(0.08, 0);
  s.lineTo(0, -0.16);
  s.closePath();
  flagGeo = new ExtrudeGeometry(s, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  return flagGeo;
}

export function addLivingRoom(parent: Group): {
  lamp: [number, number, number];
  window: [number, number, number];
} {
  addBox(parent, 6.6, 0.1, 1.35, PALETTE.wood, -1.4, WALL_H + 0.08, WALL_Z + 0.35, {
    cast: true,
    mat: woodMaterial(),
  });
  addBox(parent, 6.4, WALL_H, 0.16, PALETTE.plaster, -1.55, WALL_H / 2, WALL_Z, {
    receive: true,
    mat: plasterMaterial(),
  });
  addBox(parent, 6.2, 0.62, 0.18, PALETTE.sage, -1.55, 0.32, WALL_Z + 0.04, {
    receive: true,
    mat: stdMat(PALETTE.sage, 0.9),
  });
  addBox(parent, 0.16, WALL_H, 2.2, PALETTE.plaster, -4.55, WALL_H / 2, -0.55, {
    receive: true,
    mat: plasterMaterial(),
  });

  const winX = -2.15;
  const winY = 1.55;
  const winZ = WALL_Z + 0.1;
  addBox(parent, 1.25, 0.95, 0.08, PALETTE.wood, winX, winY, winZ, { mat: woodMaterial() });
  const glass = glassMat();
  glass.color.set('#FFE6CC');
  glass.emissive.set('#FFD2A8');
  glass.emissiveIntensity = 0.7;
  addBox(parent, 0.95, 0.68, 0.04, '#FFE1C2', winX, winY, winZ + 0.02, {
    mat: glass,
    cast: false,
  });
  addBox(parent, 0.14, 0.9, 0.06, PALETTE.blush, winX - 0.62, winY, winZ + 0.06, {
    mat: stdMat(PALETTE.blush, 0.9),
  });
  addBox(parent, 0.14, 0.9, 0.06, PALETTE.blush, winX + 0.62, winY, winZ + 0.06, {
    mat: stdMat(PALETTE.blush, 0.9),
  });
  addBox(parent, 1.15, 0.1, 0.06, PALETTE.cream2, winX, winY + 0.5, winZ + 0.07);

  const colors = [
    PALETTE.sageLight,
    PALETTE.blush,
    PALETTE.butter,
    PALETTE.hydrangea,
    PALETTE.strawberry,
    PALETTE.sage,
    PALETTE.rose,
  ];
  colors.forEach((color, i) => {
    const flag = new Mesh(flagGeometry(), stdMat(color, 0.9));
    flag.position.set(-3.7 + i * 0.28, 2.12, WALL_Z + 0.12);
    parent.add(flag);
  });
  const rod = addCyl(parent, 0.008, 1.9, PALETTE.woodDark, -2.7, 2.18, WALL_Z + 0.14);
  rod.rotation.z = Math.PI / 2;

  framePicture(parent, -3.45, 1.62, WALL_Z + 0.12, PALETTE.sage);
  framePicture(parent, -0.85, 1.7, WALL_Z + 0.12, PALETTE.blush);

  const shelfY = 1.95;
  addBox(parent, 0.7, 0.06, 0.22, PALETTE.wood, -3.7, shelfY, WALL_Z + 0.2, {
    mat: woodMaterial(),
  });
  addPothos(parent, -3.7, shelfY + 0.08, WALL_Z + 0.22);

  addMonstera(parent, -4.15, 0.85);
  const lamp = addLivingFurniture(parent).lampLightPos;
  return { lamp, window: [winX, winY, winZ + 0.2] };
}

function framePicture(parent: Group, x: number, y: number, z: number, matte: string): void {
  addBox(parent, 0.52, 0.4, 0.04, PALETTE.wood, x, y, z, { mat: woodMaterial(), cast: false });
  addBox(parent, 0.44, 0.32, 0.015, matte, x, y, z + 0.02, { cast: false });
  const artMat = uniqueStd('#ffffff', 0.85, 0);
  artMat.map = pictureTexture();
  const art = new Mesh(new PlaneGeometry(0.38, 0.26), artMat);
  art.position.set(x, y, z + 0.04);
  parent.add(art);
}
