import {
  ACESFilmicToneMapping,
  Box3,
  Clock,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Character, type FigureId } from '../characters/Character';
import { loadFigureModels } from '../characters/loadFigures';
import { STRINGS } from '../content/strings.en';
import { LOOK } from '../scene/look';
import { PALETTE } from '../scene/materials';
import { contactBlob } from '../scene/props/kit';
import { h } from '../ui/h';

const YAWS = { Front: 0, '3/4': Math.PI / 4, Side: Math.PI / 2, Back: Math.PI };
const IDS: FigureId[] = ['brandon', 'rae', 'steffi'];

export function startLab(): void {
  const root = document.getElementById('app');
  if (!root) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'view';
  root.append(canvas);

  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = LOOK.exposure;
  renderer.setClearColor(new Color(PALETTE.cream2));
  const scene = new Scene();
  scene.add(new HemisphereLight(LOOK.hemiSky, LOOK.hemiGround, LOOK.hemi));
  const key = new DirectionalLight(LOOK.key, LOOK.keyIntensity);
  key.position.set(-5.2, 8.4, 6.4);
  scene.add(key);
  const fill = new DirectionalLight(LOOK.fill, LOOK.fillIntensity);
  fill.position.set(-0.6, 2.2, 5.4);
  scene.add(fill);

  const camera = new PerspectiveCamera(32, 1, 0.05, 40);
  const turn = new Group();
  scene.add(turn);
  const figures = IDS.map((id) => new Character(id));
  const status = h('p', { text: STRINGS.loading });
  status.style.cssText =
    'position:fixed;top:18px;left:18px;z-index:6;margin:0;font-weight:700;color:#5C4638;';
  root.append(status);

  const bar = h('div', { class: 'lab-ui' });
  (Object.keys(YAWS) as (keyof typeof YAWS)[]).forEach((label) => {
    const btn = h('button', {
      type: 'button',
      text: label === '3/4' ? STRINGS.threeQuarter : label,
    });
    btn.addEventListener('click', () => {
      turn.rotation.y = YAWS[label];
    });
    bar.append(btn);
  });
  bar.append(h('span', { text: STRINGS.labTitle }));
  root.append(bar);

  const frame = () => frameTurn(camera, renderer, turn);
  void loadFigureModels().then((models) => {
    figures.forEach((fig, i) => {
      const model = models?.[fig.id];
      if (model) fig.mount(model);
      else fig.useFallback();
      fig.rig.root.position.x = (i - 1) * 0.92;
      turn.add(fig.rig.root);
      contactBlob(turn, fig.id === 'rae' ? 0.22 : 0.32, fig.rig.root.position.x, 0);
    });
    status.remove();
    frame();
  });

  const clock = new Clock();
  window.addEventListener('resize', frame);
  const loop = () => {
    const t = clock.getElapsedTime();
    figures.forEach((fig) => fig.tick(t));
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  frame();
  loop();
}

/** Tallest figure about 70% of the frame, pulled back if the row is wider. */
function frameTurn(camera: PerspectiveCamera, renderer: WebGLRenderer, turn: Group): void {
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = 32;
  turn.updateMatrixWorld(true);
  const box = new Box3().setFromObject(turn);
  if (box.isEmpty()) {
    camera.position.set(0, 0.7, 3.2);
    camera.lookAt(0, 0.5, 0);
    camera.updateProjectionMatrix();
    return;
  }
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const vFov = (camera.fov * Math.PI) / 180;
  const distH = size.y / 0.7 / (2 * Math.tan(vFov / 2));
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  const distW = size.x / 0.86 / (2 * Math.tan(hFov / 2));
  const dist = Math.max(distH, distW, 1.2);
  camera.position.set(center.x, center.y, center.z + dist);
  camera.lookAt(center);
  camera.updateProjectionMatrix();
}
