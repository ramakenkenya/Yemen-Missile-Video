import * as T from '../vendor/three.module.min.js';
import { seatedActor } from './actors.js';
import { material } from './workshop.js';
const { sin, cos, PI } = Math;
const V = (...a) => new T.Vector3(...a);
const smooth = T.MathUtils.smoothstep;
const up = V(0, 1, 0);
const unitBox = new T.BoxGeometry(),
  unitBall = new T.SphereGeometry(1, 16, 10);
const colors = new Map();
function paint(c, k = 'cloth') {
  const key = c + k;
  if (!colors.has(key)) colors.set(key, material(c, k, { side: T.DoubleSide }));
  return colors.get(key);
}
function mesh(p, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  p.add(o);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
function box(p, c, x, y, z, w, h, d) {
  const m = mesh(p, unitBox, paint(c, 'wood'), x, y, z);
  m.scale.set(w, h, d);
  return m;
}
let shade;
export function contact(p, x, y, z, w, d, opacity = 0.48) {
  if (!shade) {
    const n = 64,
      rgba = new Uint8Array(n * n * 4);
    for (let k = 0; k < n * n; k++) {
      const r = Math.hypot(((k % n) - 31.5) / 32, (Math.floor(k / n) - 31.5) / 32);
      rgba.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r * r) ** 3)], k * 4);
    }
    shade = new T.DataTexture(rgba, n, n);
    shade.magFilter = T.LinearFilter;
    shade.needsUpdate = true;
  }
  const o = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      color: 0x281607,
      map: shade,
      transparent: true,
      depthWrite: false,
      opacity,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  o.position.set(x, y, z);
  o.rotation.x = -PI / 2;
  p.add(o);
  return o;
}
// Tapered fabric sections with creases around each seam.
function cloth(parent, c, profile) {
  const rows = profile.length,
    sides = 28,
    data = [],
    ix = [];
  for (let j = 0; j < rows; j++) {
    const [h, x, z, d = 0] = profile[j];
    for (let i = 0; i < sides; i++) {
      const a = (2 * PI * i) / sides,
        r = 1 + 0.032 * sin(9 * a + j * 0.55) + 0.016 * cos(15 * a);
      data.push(x * r * sin(a), h, z * r * cos(a) + d);
      const k = j * sides + i,
        m = j * sides + ((i + 1) % sides);
      if (j) ix.push(k - sides, m - sides, k, m - sides, m, k);
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  g.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      data.flatMap((v, i) => (i % 3 === 0 ? [v * 3 + data[i + 2] * 2, data[i + 1] * 4] : [])),
      2,
    ),
  );
  return mesh(parent, g, paint(c));
}
function load(chest, id) {
  const g = new T.Group();
  g.name = 'Closed supply case';
  chest.add(g);
  g.position.set(0, 0.256, 0.301);
  box(g, id ? '#8c5b38' : '#ad794d', 0, 0, 0, 0.339, 0.188, 0.235);
  for (const y of [-0.081, 0.083]) box(g, '#cb965c', 0, y, 0, 0.348, 0.028, 0.248);
  for (const x of [-0.108, 0.108]) {
    box(g, '#574332', x, 0, 0, 0.021, 0.203, 0.255);
    for (const y of [-0.085, 0.085]) box(g, '#b69262', x, y, 0.13, 0.012, 0.01, 0.005);
  }
  for (const y of [-0.033, 0.033]) box(g, '#704829', 0, y, 0.118, 0.336, 0.004, 0.002);
}
// Each 0.52 second half stride is one step. Turns occur on planted steps.
// A planted foot is a fixed point in the lane, independent of body advancement.
const stride = 0.46,
  length = 16,
  period = 2 * (length + 2);
export function route(step, id) {
  const n = T.MathUtils.euclideanModulo(step, period),
    turn = n >= length + 2;
  const k = turn ? n - length - 2 : n;
  const phase = smooth(k, length, length + 2);
  // Smoothly gather momentum out of a turn and settle onto the final step.
  const gain = (q) => q ** 3 * (6 - 8 * q + 3 * q * q);
  const along = k < 1 ? gain(k) : k > length - 1 ? length - gain(Math.max(0, length - k)) : k;
  const x = -1.28 + 0.69 * stride * (turn ? length - along : along);
  const yaw = PI / 2 + PI * ((turn ? 1 : 0) + phase);
  return { x, yaw, z: id ? 1.37 : 0.55, look: 0.43 * Math.sin(PI * smooth(k, length - 0.7, length + 1.65)) };
}
export function footAt(step, side, id) {
  const k = Math.floor((step + (side > 0 ? 1 : 0)) / 2) * 2 - (side > 0 ? 1 : 0),
    frac = step - k;
  function pin(n) {
    const { x, yaw, z } = route(n + 0.5, id);
    return V(x, 0.052, z).add(
      V(0.102 * side, 0, 0.016)
        .multiplyScalar(0.69)
        .applyAxisAngle(up, yaw),
    );
  }
  const q = smooth(frac, 1, 2),
    v = pin(k).lerp(pin(k + 2), q);
  v.y += 0.059 * Math.sin(q * PI);
  return v;
}
function worker(group, id) {
  const actor = seatedActor(group, 0, 0, id ? -1 : 1, true),
    { root, chest, carry } = actor.tick.rig;
  root.name = id ? 'Porter in blue' : 'Porter in ochre';
  root.scale.setScalar(0.69);
  load(chest, id);
  const tunic = id ? '#727e7b' : '#907150',
    pants = id ? '#d5bf96' : '#62544b';
  cloth(root, tunic, [
    [0.337, 0.221, 0.195],
    [0.355, 0.216, 0.19],
    [0.405, 0.204, 0.166],
    [0.43, 0.187, 0.154],
    [0.51, 0.17, 0.136],
    [0.55, 0.162, 0.134],
    [0.615, 0.161, 0.126],
    [0.66, 0.127, 0.109],
  ]);
  cloth(root, '#493d35', [
    [0.478, 0.185, 0.15],
    [0.484, 0.188, 0.151],
    [0.522, 0.181, 0.146],
    [0.53, 0.172, 0.14],
  ]);
  const legs = [-1, 1].map((side) => {
    let upper = cloth(root, pants, [
      [-0.5, 0.074, 0.08],
      [-0.35, 0.074, 0.083],
      [0.18, 0.089, 0.094],
      [0.5, 0.081, 0.085],
    ]);
    let lower = cloth(root, pants, [
      [-0.5, 0.057, 0.067],
      [-0.43, 0.064, 0.071],
      [-0.34, 0.061, 0.079],
      [-0.05, 0.08, 0.095],
      [0.42, 0.073, 0.084],
      [0.52, 0.076, 0.086],
    ]);
    let boot = new T.Group();
    root.add(boot);
    mesh(boot, unitBall, paint('#493529'), 0, 0.013, 0.044).scale.set(0.059, 0.054, 0.126);
    mesh(boot, unitBall, paint('#302822'), 0, -0.022, 0.045).scale.set(0.061, 0.025, 0.129);
    const knee = mesh(root, unitBall, paint(pants));
    knee.name = 'Knee';
    knee.scale.set(0.076, 0.079, 0.083);
    const shadow = contact(group, 0, 0.021, 0, 0.19, 0.35);
    return { side, upper, lower, boot, knee, shadow };
  });
  function join(o, a, b) {
    o.position.lerpVectors(a, b, 0.5);
    o.scale.y = a.distanceTo(b) + 0.03;
    o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
  }
  return (t) => {
    const step = t / 0.52 + (id ? 21.8 : 3.7),
      cycle = PI * step,
      { x, yaw, z, look } = route(step, id);
    root.position.set(x, 0.279 - 0.012 * cos(cycle * 2), z + 0.023 * sin(cycle));
    root.rotation.y = yaw;
    carry(t + id * 2.06, cycle, look, t);
    for (let { side, upper, lower, boot, knee, shadow } of legs) {
      const foot = footAt(step, side, id);
      shadow.position.set(foot.x, 0.021, foot.z);
      shadow.rotation.z = yaw;
      shadow.material.opacity = 0.6 - 4 * (foot.y - 0.052);
      const ankle = foot.sub(root.position).applyAxisAngle(up, -yaw).divideScalar(0.69);
      const hip = V(0.097 * side, 0.413, 0),
        axis = ankle.clone().sub(hip);
      const distance = axis.length();
      axis.normalize();
      const pole = V(side * 0.08, 0, 1);
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      const radius = Math.sqrt(Math.max(0.0005, 0.39 ** 2 - (distance * 0.5) ** 2));
      knee.position.lerpVectors(hip, ankle, 0.5).addScaledVector(pole, radius);
      join(upper, knee.position, hip);
      join(lower, ankle, knee.position);
      boot.position.copy(ankle);
      const phase = T.MathUtils.euclideanModulo(step + (side > 0 ? 1 : 0), 2);
      boot.rotation.x = phase <= 1 ? 0 : 0.33 * sin((phase - 1) * 2 * PI);
    }
  };
}
export function porters(scene) {
  const lane = new T.Group();
  lane.name = 'Workshop lane';
  scene.add(lane);
  const tick = [0, 1].map((i) => worker(lane, i));
  return (t, visible) => {
    lane.visible = visible;
    if (visible) for (const update of tick) update(t);
  };
}
