import type { Scene } from 'three';
import { DirectionalLight, HemisphereLight, PointLight } from 'three';
import type { GlowSpots } from './house/build';

export interface Lights {
  sun: DirectionalLight;
  porch: PointLight;
  lamp: PointLight;
}

export function addLights(
  scene: Scene,
  glows: GlowSpots,
  shadows: boolean,
  mapSize: number,
): Lights {
  const hemi = new HemisphereLight('#FFF1E4', '#D9C4B0', 0.72);
  scene.add(hemi);

  const sun = new DirectionalLight('#FFE7C8', 1.85);
  sun.position.set(-5.2, 8.4, 6.4);
  sun.target.position.set(0.4, 0.7, 0.15);
  scene.add(sun.target);
  sun.castShadow = shadows;
  if (shadows) {
    sun.shadow.mapSize.set(mapSize, mapSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 18;
    sun.shadow.camera.left = -5.2;
    sun.shadow.camera.right = 5.2;
    sun.shadow.camera.top = 4.2;
    sun.shadow.camera.bottom = -3.6;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 2;
    sun.shadow.camera.updateProjectionMatrix();
  }
  scene.add(sun);

  const rim = new DirectionalLight('#C9D6EA', 0.55);
  rim.position.set(6.2, 4.2, -3.4);
  scene.add(rim);

  const lamp = new PointLight('#FFE2B8', 2.4, 6.5, 2);
  lamp.position.set(glows.lamp[0], glows.lamp[1], glows.lamp[2]);
  scene.add(lamp);

  const pendant = new PointLight('#FFE7C4', 1.1, 4.5, 2);
  pendant.position.set(-2.4, 2.0, -0.35);
  scene.add(pendant);

  const porch = new PointLight('#FFD7A4', 2.2, 5.5, 2);
  porch.position.set(glows.lantern[0], glows.lantern[1], glows.lantern[2]);
  scene.add(porch);

  const sconce = new PointLight('#FFC48A', 0.32, 2.4, 2);
  sconce.position.set(glows.sconce[0], glows.sconce[1], glows.sconce[2]);
  scene.add(sconce);

  const windowLight = new PointLight('#FFD2A8', 1.2, 4.2, 2);
  windowLight.position.set(glows.window[0], glows.window[1], glows.window[2] + 0.3);
  scene.add(windowLight);

  const porchFill = new PointLight('#FFE6C8', 1.15, 3.4, 2);
  porchFill.position.set(2.1, 1.35, 0.95);
  scene.add(porchFill);

  const faceFill = new DirectionalLight('#F4EBE3', 0.48);
  faceFill.position.set(-0.6, 2.2, 5.4);
  scene.add(faceFill);

  return { sun, porch, lamp };
}
