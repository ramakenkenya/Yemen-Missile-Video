import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import { readFileSync } from 'node:fs';
import { makeSet } from '../src/set.js';
import { looks, skyPhase } from '../src/light.js';
import { framing } from '../studio/views.js';
import { deskBeat } from '../src/desk-action.js';

function build() {
  globalThis.document = {
    createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }),
  };
  const scene = new T.Scene();
  scene.fog = new T.FogExp2('#ccbbaa', 0.025);
  return { scene, step: makeSet(scene) };
}
test('Six reproducible lighting states change shadows, sky, haze and emissive panes', () => {
  const { scene, step } = build(),
    sky = scene.getObjectByName('Painted sky').material.uniforms;
  const glass = scene.children.find((o) => o.material?.userData.glass);
  const values = {};
  for (const mode of Object.keys(looks)) {
    scene.userData.light = mode;
    step(2, 1.55, 3);
    values[mode] = [
      scene.userData.sun.intensity,
      sky.topColor.value.getHex(),
      scene.fog.density,
      glass.material.emissiveIntensity,
    ];
  }
  assert.equal(new Set(Object.values(values).map((x) => x[1])).size, 6);
  assert(values.dust[2] > values.morning[2] * 2);
  assert(values.night[3] > values.cloud[3] * 5);
  assert(Math.abs(skyPhase(1.3) - skyPhase(25.3)) < 1e-6);
});
test('Page light recedes with the tilt, loose fabric and free edge follow weather on rewind', () => {
  const { scene, step } = build();
  const page = scene.getObjectByName('Handoff sheet');
  const shawl = scene.getObjectByName('Shoulder shawl · two hanging ends');
  const glow = scene.getObjectByName('Light from the page');
  function frame(t, w) {
    step(2, t, w);
    return {
      light: glow.intensity,
      shirt: shawl.geometry.attributes.position.array.slice(),
      page: page.geometry.attributes.position.array.slice(),
      grip: page.position.clone(),
    };
  }
  const first = frame(1.55, 1),
    tilted = frame(2.4, 1),
    gust = frame(1.55, 5);
  assert(first.light > tilted.light * 5);
  for (const k of ['shirt', 'page', 'grip']) assert.notDeepEqual(first[k], gust[k]);
  assert.deepEqual(first, frame(1.55, 1));
});
test('The Last Key uses a 12 second PCM master and lands on the printed source on both cameras', () => {
  const wav = readFileSync(new URL('../assets/audio/last-key.wav', import.meta.url));
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.readUInt32LE(40) / wav.readUInt32LE(28), 12);
  assert.equal(deskBeat(4.38 - 2).enter, 1);
  for (const tall of [true, false]) {
    assert.deepEqual(framing('key', 9.38, tall), framing('key', 12, tall));
    assert.deepEqual(framing('key', 12, tall), framing('reveal', 10, tall));
  }
  const { scene, step } = build(),
    underline = scene.getObjectByName('Source underline');
  for (const t of [0, 8.7, 9.38, 0]) {
    scene.userData.lastKey = t;
    step(2, t, t);
    assert.equal(underline.visible, t > 8.14);
    if (t === 9.38) assert.equal(underline.scale.x, 2.61);
  }
});
