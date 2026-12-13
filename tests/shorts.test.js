import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import { shorts, shotAt, swifts } from '../studio/shorts.js';
import { framing, marks } from '../studio/views.js';
import { looks } from '../src/light.js';

test('Five portrait edits fit with the 96-frame search card and can seek in either direction', () => {
  assert.equal(Object.keys(shorts).length, 5);
  const starts = new Set();
  for (const [id, r] of Object.entries(shorts)) {
    assert.ok(looks[r.look]);
    assert.equal(marks[id][0], r.name);
    assert.ok(r.end + 96 / 30 >= 10 && r.end + 96 / 30 <= 15);
    assert.equal(r.cuts[0][0], 0);
    starts.add(r.cuts[0][1]);
    r.cuts.forEach(([at, name], i) => {
      const cue = shotAt(id, at);
      assert.equal(cue.lens, name);
      assert.equal(cue.part, i);
      assert.ok(cue.until > at);
      assert.equal(shotAt(id, cue.until - 0.001).part, i);
      const pose = framing(id, at, true);
      framing(id, r.end, true);
      assert.deepEqual(pose, framing(id, at, true));
      assert.ok(Number.isFinite(pose.actor));
    });
  }
  assert.equal(starts.size, 5);
});
test('Folded paper birds land on the same frame after seeking and stay out of other shots', () => {
  const scene = new T.Scene(),
    update = swifts(scene),
    group = scene.children[0];
  update(0.45, true);
  const pos = group.children.map((b) => b.position.clone());
  update(1.8, true);
  assert.ok(group.children[0].position.x > pos[0].x);
  update(0.45, true);
  assert.deepEqual(
    group.children.map((b) => b.position),
    pos,
  );
  update(0.4, false);
  assert.equal(group.visible, false);
});
