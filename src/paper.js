// All distances in the seated rig's bind space. The sheet runs from the wrists
// toward the fingertips. Its two long edges stay inside the thumb/index gap.
import * as T from '../vendor/three.module.min.js';
import { gust } from './desert-wind.js';
export const grip = { halfWidth: 0.105, depth: 0.154, pad: 0.027, wrist: 0.712 };
export const pitch = (b) => -1.08 * b.lift - 0.042 * b.point;

// The original cast has flat typing hands. Sculpt a pinch on the reader only.
// Keep the wrist seam intact and leave the knuckles round.
export function readerHands(g) {
  const { position: p, skinIndex: bone, skinWeight: weight } = g.attributes;
  const ease = T.MathUtils.smoothstep;
  for (let i = 0; i < p.count; i++) {
    const joint = bone.getX(i);
    if (joint !== 4 && joint !== 7) continue;
    const side = joint === 4 ? 1 : -1;
    const x = p.getX(i) * side - 0.145,
      y = p.getY(i) - 0.571,
      z = p.getZ(i) - (side === 1 ? 0.352 : 0.297);
    const k = ease(weight.getX(i), 0.55, 0.97);
    const thumb = ease(-x, 0.042, 0.061) * ease(-y, 0.013, 0.024) * (1 - ease(z, 0.091, 0.101));
    const reach = ease(z, 0.018, 0.077) * k;
    const pad = Math.max(y, -0.024 + 0.21 * (y + 0.024));
    const under = -0.029 + Math.min(0, (y + 0.026) * 0.28);
    p.setY(i, 0.571 + T.MathUtils.lerp(y, T.MathUtils.lerp(pad, under, thumb), reach));
    p.setZ(i, p.getZ(i) + 0.032 * thumb * reach);
    p.setX(i, p.getX(i) + side * 0.01 * thumb * reach);
  }
}

export function handoff(group) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff2d6';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#934531';
  ctx.fillRect(37, 43, 9, 47);
  ctx.font = 'bold 29px serif';
  ctx.fillText('Field notes', 65, 77);
  for (let row = 0; row < 18; row++) {
    ctx.fillStyle = row % 6 === 0 ? '#976445' : '#837365';
    ctx.fillRect(39, 128 + row * 25, row % 6 === 0 ? 120 : 415 - ((row * 67) % 86), row % 6 === 0 ? 7 : 4);
  }
  ctx.fillStyle = '#b16a4a';
  ctx.fillRect(38, 588, 436, 2);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const geo = new T.PlaneGeometry(0.21, 0.25, 12, 24);
  geo.rotateX(Math.PI / 2);
  // +z points to the top, readable from the reader's side.
  const page = new T.Mesh(geo, new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.94 }));
  page.name = 'Handoff sheet';
  page.castShadow = page.receiveShadow = true;
  group.add(page);
  const pos = geo.attributes.position;
  function tick(b, t) {
    const angle = pitch(b);
    page.quaternion.setFromEuler(new T.Euler(angle, -Math.PI / 2, 0, 'YXZ'));
    page.position.set(0, -grip.pad, grip.depth).applyQuaternion(page.quaternion);
    page.position.add(
      new T.Vector3(
        1.1 - (0.352 + 0.047 * b.lift + 0.024 * b.point),
        grip.wrist + 0.185 * b.lift + 0.017 * b.point,
        0,
      ),
    );
    const wind = gust(t - 0.26);
    for (let i = 0; i < pos.count; i++) {
      const free = T.MathUtils.smoothstep(pos.getZ(i), 0.028, 0.129);
      const flutter = 0.006 * wind * Math.sin(5 * t + pos.getX(i) * 15);
      pos.setY(i, free * b.lift * (-0.014 + flutter + 0.003 * Math.cos(20 * pos.getX(i))));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return tick;
}
