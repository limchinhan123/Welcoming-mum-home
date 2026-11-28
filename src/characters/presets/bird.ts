import { ConeGeometry, Group, Mesh, SphereGeometry } from 'three';
import { PALETTE, toyMat } from '../../scene/materials';

const body = new SphereGeometry(1, 12, 10);
const beak = new ConeGeometry(0.08, 0.16, 6);

export function buildBird(): Group {
  const g = new Group();
  g.name = 'bird';
  const torso = new Mesh(body, toyMat(PALETTE.bird));
  torso.scale.set(0.08, 0.07, 0.1);
  const head = new Mesh(body, toyMat(PALETTE.bird));
  head.scale.setScalar(0.05);
  head.position.set(0, 0.06, 0.05);
  const bill = new Mesh(beak, toyMat(PALETTE.butter));
  bill.scale.setScalar(0.18);
  bill.rotation.x = Math.PI / 2;
  bill.position.set(0, 0.05, 0.1);
  const wing = new Mesh(body, toyMat(PALETTE.blueberry));
  wing.scale.set(0.02, 0.05, 0.07);
  wing.position.set(0.07, 0.01, 0);
  const wing2 = wing.clone();
  wing2.position.x *= -1;
  g.add(torso, head, bill, wing, wing2);
  return g;
}
