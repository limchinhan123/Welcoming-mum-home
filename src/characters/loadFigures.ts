import {
  Box3,
  Color,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  type Group,
  type Material,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { FigureId } from './Character';

/** Scene scale. Rae stays 0.62× Brandon; Steffi stays just under him. */
export const FIGURE_HEIGHT: Record<FigureId, number> = {
  brandon: 1.5,
  steffi: 1.425,
  rae: 0.93,
};

const URLS: Record<FigureId, string> = {
  brandon: '/models/brandon_opt.glb',
  rae: '/models/rae_opt.glb',
  steffi: '/models/steffi_opt.glb',
};

let pending: Promise<Record<FigureId, Group> | null> | null = null;

/** Load the three TRELLIS meshes once. Null if the files or decoder fail. */
export function loadFigureModels(): Promise<Record<FigureId, Group> | null> {
  if (!pending) pending = fetchFigures();
  return pending;
}

async function fetchFigures(): Promise<Record<FigureId, Group> | null> {
  try {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const ids = Object.keys(URLS) as FigureId[];
    const pairs = await Promise.all(
      ids.map(async (id) => {
        const gltf = await loader.loadAsync(URLS[id]);
        const model = gltf.scene;
        model.name = id;
        fitFeet(model, FIGURE_HEIGHT[id]);
        finishMaterials(model);
        return [id, model] as const;
      }),
    );
    return Object.fromEntries(pairs) as Record<FigureId, Group>;
  } catch (err) {
    console.warn('Character models did not load', err);
    pending = null;
    return null;
  }
}

/** Centre on x/z, plant the feet at y=0, scale to `height`. Faces +Z. */
export function fitFeet(root: Object3D, height: number): void {
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);
  const box = new Box3().setFromObject(root);
  const h = Math.max(0.001, box.max.y - box.min.y);
  const s = height / h;
  root.scale.setScalar(s);
  root.position.set(
    -((box.min.x + box.max.x) / 2) * s,
    -box.min.y * s,
    -((box.min.z + box.max.z) / 2) * s,
  );
  root.updateMatrixWorld(true);
}

function finishMaterials(root: Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    if (!mesh.geometry.getAttribute('normal')) mesh.geometry.computeVertexNormals();
    const source = mesh.material;
    const list = Array.isArray(source) ? source : [source];
    const next = list.map((mat) => naturalSkin(mat));
    mesh.material = Array.isArray(source) ? next : next[0]!;
  });
}

/** Keep the TRELLIS albedo. A peach multiply plus ACES turns skin orange. */
function naturalSkin(mat: Material): Material {
  const std = mat as MeshStandardMaterial;
  if (!std.isMeshStandardMaterial) return mat;
  const map = std.map;
  if (map) map.colorSpace = SRGBColorSpace;
  const next = new MeshPhysicalMaterial({
    map,
    color: new Color('#ffffff'),
    // Lift the albedo a little on its own so golden-hour light + ACES doesn't push
    // skin to tan/orange and faces in shade stay readable.
    emissive: new Color('#ffffff'),
    emissiveMap: map,
    emissiveIntensity: 0.2,
    roughness: 0.78,
    metalness: 0,
    sheen: 0.08,
    sheenRoughness: 0.7,
    sheenColor: new Color('#fff8f4'),
    envMapIntensity: 0,
  });
  std.dispose();
  return next;
}
