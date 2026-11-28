import { ExtrudeGeometry, Mesh, PlaneGeometry, Shape, type Group } from 'three';
import {
  PALETTE,
  curtainMaterial,
  glassMat,
  pictureTexture,
  stdMat,
  uniqueStd,
  woodMaterial,
} from '../materials';
import { addLivingFurniture } from '../props/furniture';
import { addBox, addCyl } from '../props/kit';
import { addMonstera, addPothos } from '../props/plants';
import { WALL_H, WALL_Z, WINDOW } from './layout';

let flagGeo: ExtrudeGeometry | null = null;

function flagGeometry(): ExtrudeGeometry {
  if (flagGeo) return flagGeo;
  const s = new Shape();
  s.moveTo(-0.07, 0);
  s.lineTo(0.07, 0);
  s.lineTo(0, -0.14);
  s.closePath();
  flagGeo = new ExtrudeGeometry(s, {
    depth: 0.015,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  return flagGeo;
}

export function addLivingRoom(parent: Group): {
  lamp: [number, number, number];
  pendant: [number, number, number];
  window: [number, number, number];
} {
  const winX = WINDOW.x;
  const winY = WINDOW.y;
  const winZ = WALL_Z + 0.04;
  addBox(parent, WINDOW.w + 0.12, WINDOW.h + 0.12, 0.05, PALETTE.wood, winX, winY, winZ, {
    mat: woodMaterial(),
  });
  const glass = glassMat();
  glass.color.set('#FFE3C4');
  glass.emissive.set('#FFC48A');
  glass.emissiveIntensity = 0.9;
  glass.opacity = 0.42;
  const pane = new Mesh(new PlaneGeometry(WINDOW.w - 0.06, WINDOW.h - 0.06), glass);
  pane.position.set(winX, winY, winZ + 0.03);
  pane.userData.noMerge = true;
  parent.add(pane);
  addBox(parent, 0.03, WINDOW.h - 0.02, 0.03, PALETTE.wood, winX, winY, winZ + 0.045, {
    mat: woodMaterial(),
  });
  addBox(parent, WINDOW.w - 0.02, 0.03, 0.03, PALETTE.wood, winX, winY, winZ + 0.045, {
    mat: woodMaterial(),
  });

  const cloth = curtainMaterial();
  const left = new Mesh(new PlaneGeometry(0.22, WINDOW.h + 0.08), cloth);
  left.position.set(winX - WINDOW.w * 0.42, winY - 0.02, winZ + 0.08);
  left.rotation.y = 0.18;
  parent.add(left);
  const right = new Mesh(new PlaneGeometry(0.22, WINDOW.h + 0.08), cloth);
  right.position.set(winX + WINDOW.w * 0.42, winY - 0.02, winZ + 0.08);
  right.rotation.y = -0.18;
  parent.add(right);
  addBox(
    parent,
    WINDOW.w + 0.28,
    0.05,
    0.05,
    PALETTE.wood,
    winX,
    winY + WINDOW.h * 0.55,
    winZ + 0.07,
    {
      mat: woodMaterial(),
    },
  );

  const colors = [
    PALETTE.sageLight,
    PALETTE.blush,
    PALETTE.butter,
    PALETTE.hydrangea,
    PALETTE.rose,
    PALETTE.sage,
  ];
  colors.forEach((color, i) => {
    const flag = new Mesh(flagGeometry(), stdMat(color, 0.9));
    flag.position.set(-1.05 + i * 0.22, WALL_H - 0.28, WALL_Z + 0.12);
    parent.add(flag);
  });
  const rod = addCyl(parent, 0.008, 1.25, PALETTE.woodDark, -0.5, WALL_H - 0.2, WALL_Z + 0.14);
  rod.rotation.z = Math.PI / 2;

  framePicture(parent, -1.12, 1.42, WALL_Z + 0.08, 0.42, 0.32);
  framePicture(parent, 0.78, 1.38, WALL_Z + 0.08, 0.36, 0.3);

  const shelfY = 1.38;
  addBox(parent, 0.5, 0.04, 0.14, PALETTE.wood, -1.12, shelfY, WALL_Z + 0.16, {
    mat: woodMaterial(),
  });
  addPothos(parent, -1.12, shelfY + 0.06, WALL_Z + 0.16);
  addMonstera(parent, -1.2, 0.12);

  const furn = addLivingFurniture(parent);
  return {
    lamp: furn.lampLightPos,
    pendant: furn.pendant,
    window: [winX, winY, winZ + 0.2],
  };
}

function framePicture(parent: Group, x: number, y: number, z: number, w: number, h: number): void {
  addBox(parent, w, h, 0.035, PALETTE.wood, x, y, z, { mat: woodMaterial(), cast: false });
  const artMat = uniqueStd('#ffffff', 0.85, 0);
  artMat.map = pictureTexture();
  const art = new Mesh(new PlaneGeometry(w - 0.06, h - 0.06), artMat);
  art.position.set(x, y, z + 0.03);
  parent.add(art);
}
