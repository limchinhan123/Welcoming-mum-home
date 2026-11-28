import {
  Matrix4,
  Mesh,
  type BufferGeometry,
  type Group,
  type InstancedMesh,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Paintable = Material & {
  color?: { getHexString(): string };
  roughness?: number;
  metalness?: number;
  emissive?: { getHexString(): string };
  emissiveIntensity?: number;
  map?: { uuid: string } | null;
  transparent?: boolean;
  opacity?: number;
};

/**
 * Bake static meshes that share a look into one draw.
 * Instanced meshes and anything flagged `userData.noMerge` (or parented under
 * one) stay as they are. Unmapped geometries are flattened to one attribute
 * layout so three does not log a merge error.
 */
export function mergeByMaterial(root: Group): number {
  root.updateMatrixWorld(true);
  const inv = new Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map<string, { mat: Material; items: { mesh: Mesh; geo: BufferGeometry }[] }>();
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh || (mesh as InstancedMesh).isInstancedMesh) return;
    if (skipMerge(mesh) || Array.isArray(mesh.material)) return;
    const geo = prepared(mesh, inv);
    const key = `${materialKey(mesh.material)}|${signature(geo)}`;
    const bucket = groups.get(key) ?? { mat: mesh.material, items: [] };
    bucket.items.push({ mesh, geo });
    groups.set(key, bucket);
  });

  let mergedCount = 0;
  for (const { mat, items } of groups.values()) {
    if (items.length < 2) {
      items.forEach((item) => item.geo.dispose());
      continue;
    }
    const merged = mergeGeometries(
      items.map((item) => item.geo),
      false,
    );
    items.forEach((item) => item.geo.dispose());
    if (!merged) continue;
    for (const item of items) item.mesh.removeFromParent();
    const mesh = new Mesh(merged, mat);
    mesh.castShadow = items.some((item) => item.mesh.castShadow);
    mesh.receiveShadow = true;
    mesh.userData.noMerge = true;
    root.add(mesh);
    mergedCount += 1;
  }
  return mergedCount;
}

function prepared(mesh: Mesh, inv: Matrix4): BufferGeometry {
  let geo = mesh.geometry.clone();
  geo.applyMatrix4(mesh.matrixWorld.clone().premultiply(inv));
  const mat = mesh.material as Paintable;
  for (const name of Object.keys(geo.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
  }
  if (!mat.map) geo.deleteAttribute('uv');
  geo.clearGroups();
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  if (geo.index && !mat.map) {
    const flat = geo.toNonIndexed();
    geo.dispose();
    geo = flat;
  }
  return geo;
}

function materialKey(mat: Material): string {
  const m = mat as Paintable;
  if (!m.color) return mat.uuid;
  return [
    mat.type,
    m.color.getHexString(),
    (m.roughness ?? 0).toFixed(1),
    (m.metalness ?? 0).toFixed(1),
    m.emissive?.getHexString() ?? '',
    (m.emissiveIntensity ?? 0).toFixed(1),
    m.map?.uuid ?? '',
    m.transparent ? 't' : 'o',
    (m.opacity ?? 1).toFixed(2),
  ].join('|');
}

function skipMerge(obj: Object3D): boolean {
  let cur: Object3D | null = obj;
  while (cur) {
    if (cur.userData.noMerge) return true;
    cur = cur.parent;
  }
  return false;
}

function signature(geo: BufferGeometry): string {
  const attrs = Object.keys(geo.attributes)
    .sort()
    .map((name) => {
      const attr = geo.getAttribute(name);
      return `${name}:${attr.itemSize}:${attr.normalized ? 1 : 0}:${attr.array.constructor.name}`;
    });
  return `${geo.index ? 'i' : 'n'}|${attrs.join(',')}`;
}
