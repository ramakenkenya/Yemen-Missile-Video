import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import { workstation } from '../src/workstation.js';
import { deskBeat } from '../src/desk-action.js';
import { footAt, route } from '../src/porters.js';
import { framing, marks } from '../studio/views.js';
import { glide, openingKeys } from '../src/lens.js';
import { curtain } from '../src/workshop.js';
import { gust } from '../src/desert-wind.js';

test('Both reader hands hold opposite edges through lift, hold, lowering and rewind', () => {
  const noop = () => {};
  globalThis.document = {
    createElement: () => ({ getContext: () => new Proxy({}, { get: () => noop, set: () => true }) }),
  };
  const { group, tick, performers } = workstation(new T.Scene(), 0, 0);
  const page = group.getObjectByName('Handoff sheet'),
    skin = performers[1].rig.root.getObjectByName('skin');
  const { skinIndex, skinWeight } = skin.geometry.attributes,
    point = new T.Vector3();
  for (const t of [0, 0.68, 1.15, 1.57, 2, 2.9, 3.32, 3.78, 4.3, 4.68, 4.99, 6, 7.19, 1.15, 0]) {
    tick(t);
    group.updateMatrixWorld(true);
    skin.skeleton.update();
    const inverse = page.matrixWorld.clone().invert().multiply(skin.matrixWorld);
    for (const joint of [4, 7]) {
      const side = joint === 4 ? 1 : -1;
      const near = [];
      for (let i = 0; i < skinIndex.count; i++) {
        if (skinIndex.getX(i) !== joint || skinWeight.getX(i) < 0.7) continue;
        skin.getVertexPosition(i, point).applyMatrix4(inverse);
        if (point.x * side > 0.065 && point.x * side < 0.105 && point.z > -0.125 && point.z < 0.028)
          near.push(point.y);
      }
      assert(
        near.filter((y) => Math.abs(y) < 0.003).length > 12,
        'insufficient contact on hand ' + joint + ' at ' + t,
      );
      assert(
        near.some((y) => y < -0.003) && near.some((y) => y > 0.003),
        'page must sit between finger and thumb',
      );
    }
  }
});
test('The lift precedes interrupted typing, the nod and the reader response', () => {
  assert.equal(deskBeat(1.58).lift, 1);
  assert.equal(deskBeat(2.2).typing, 1);
  assert.equal(deskBeat(2.69).typing, 0);
  assert(deskBeat(3.28).nod > 0.8);
  assert.equal(deskBeat(3.28).reply, 0);
  assert.equal(deskBeat(3.57).reply, 1);
  assert.equal(deskBeat(5.3).typing, 1);
});
test('Both workers plant each foot during stance and return to the same route after 36 steps', () => {
  for (const id of [0, 1])
    for (const side of [-1, 1])
      for (let i = 0; i < 36; i += 2) {
        const step = i + (side > 0 ? 1 : 0),
          foot = footAt(step, side, id);
        assert(foot.distanceTo(footAt(step + 0.98, side, id)) < 1e-8);
        assert(foot.distanceTo(footAt(step + 36, side, id)) < 1e-8);
        assert(footAt(step + 1.55, side, id).y > foot.y + 0.04);
        assert(Math.abs(route(step, 0).z - route(step, 1).z) > 0.7);
      }
});
test('Gathered curtain headers stay anchored as the lower folds move and rewind', () => {
  const scene = new T.Scene(),
    tick = curtain(scene, 0, 0);
  const pos = scene.getObjectByName('Gathered woven curtain').geometry.attributes.position;
  const frame = (t) => {
    tick(t, gust(t - 0.17));
    return pos.array.slice();
  };
  const a = frame(1),
    b = frame(7);
  assert.deepEqual(a.slice(0, 165), b.slice(0, 165));
  assert.notDeepEqual(a.slice(-165), b.slice(-165));
  assert.deepEqual(a, frame(1));
});
test('The opening crane shares velocity and acceleration at each interior mark', () => {
  const h = 0.00001;
  for (const [t] of openingKeys.slice(1, -1)) {
    const [a, b, c, d, e] = [-2, -1, 0, 1, 2].map((q) => glide(openingKeys, t + h * q));
    c.forEach((v, i) => {
      assert(Math.abs((d[i] - 2 * v + b[i]) / h) < 0.001);
      assert(Math.abs((e[i] - 2 * d[i] + 2 * b[i] - a[i]) / (h * h)) < 0.03);
    });
  }
});
test('Each camera has a finite and distinct vertical composition, including on the turns', () => {
  for (const id of Object.keys(marks)) {
    assert.notDeepEqual(framing(id, 2, true), framing(id, 2, false));
    for (const portrait of [false, true])
      for (let n = 0; n <= 24 * 24; n++) {
        const v = framing(id, n / 24, portrait);
        assert([...v.pos, ...v.aim, ...v.focus, v.fov, v.blur].every(Number.isFinite));
        assert(v.fov > 20 && v.fov < 80);
      }
  }
});
test('All four cover corners and both seated heads remain in the planned reveal frames', () => {
  for (const portrait of [true, false])
    for (const t of [0, 2.8, 3.7, 10, 14.4]) {
      const pose = framing('reveal', t, portrait);
      const cam = new T.PerspectiveCamera(pose.fov, portrait ? 9 / 16 : 16 / 9, 0.025, 120);
      cam.position.fromArray(pose.pos);
      cam.lookAt(...pose.aim);
      cam.updateMatrixWorld();
      const points =
        t >= 10
          ? [
              [-7.6, -0.35, 4.75],
              [-7.6, -0.35, -4.75],
              [7.6, -0.35, 4.75],
              [7.6, -0.35, -4.75],
            ]
          : [
              [-5.08, 1.29, 2.2],
              [-2.68, 1.29, 2.18],
            ];
      for (const v of points) {
        const ndc = new T.Vector3(...v).project(cam);
        assert(Math.max(Math.abs(ndc.x), Math.abs(ndc.y)) < 0.97);
      }
    }
});
