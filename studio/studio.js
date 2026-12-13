import { shorts, shotAt, swifts } from './shorts.js';
import * as T from '../vendor/three.module.min.js';
import { lightMenu } from '../src/light.js';
import { framing, marks } from './views.js';
import { optics } from './optics.js';
import { windListen } from '../src/wind-listen.js';
import { canvasPNG } from '../src/capture.js';
const $ = (id) => document.getElementById(id);
const canvas = $('picture'),
  seek = $('seek'),
  params = new URLSearchParams(location.search);
let portrait =
    params.get('format') === 'portrait' ||
    (!params.has('format') && matchMedia('(max-width: 650px)').matches),
  id = Object.hasOwn(marks, params.get('shot')) ? params.get('shot') : 'key';
let flock,
  guides = params.has('guides');
if (shorts[id] && !params.has('format')) portrait = true;
if (shorts[id] && !params.has('light')) params.set('light', shorts[id].look);
let pull = params.get('focus') !== 'deep',
  playing = id !== 'key' && !params.has('t') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
let time = Number(params.get('t')) || 0,
  length,
  update,
  render,
  cam,
  scene,
  lens,
  dirty = true,
  then = null,
  locked = false;
const score = $('score');
let sound = true;
function sync() {
  const cut = id === 'key';
  $('wind').hidden = cut;
  $('listen').hidden = !cut;
  $('listen').textContent = sound ? 'Score on' : 'Score off';
  $('listen').setAttribute('aria-pressed', String(sound));
  $('start').hidden = !update || !cut || playing || locked || (time > 0 && time < length);
  $('start').textContent = '▶  ' + (time >= length ? 'Replay' : 'Play') + (sound ? ' with sound' : '');
  syncWind();
  if (!cut || locked || !playing || document.hidden || !sound || !update) {
    score.pause();
    return;
  }
  score.currentTime = time;
  score.play().catch((e) => {
    if (e.name === 'AbortError' || !playing || id !== 'key' || !sound) return;
    sound = false;
    refresh();
    $('result').textContent = 'Sound unavailable. Use Score off to retry.';
  });
}
$('start').onclick = () => toggle();
$('listen').onclick = () => {
  sound = !sound;
  refresh();
};
score.onended = () => {
  if (id === 'key' && sound && playing) setTime(length);
};
document.addEventListener('visibilitychange', () => {
  then = null;
  sync();
});
const syncWind = windListen(
  $('wind'),
  () => time,
  () => playing && !locked && id !== 'key',
  () => {
    const clip = shotAt(id, time),
      lens = clip?.lens ?? id;
    return {
      near: ['desk', 'reader', 'editor', 'keys', 'folio'].includes(lens)
        ? 1
        : lens === 'curtain'
          ? 0.38
          : lens === 'reveal'
            ? 1 - T.MathUtils.smoothstep(clip?.travel ?? time, 3, 8)
            : 0,
      leaf: lens === 'orchard' ? 1 : lens === 'lane' ? 0.48 : 0.1,
      linen: lens === 'curtain' ? 1 : lens === 'desk' ? 0.4 : 0.15,
      pan: lens === 'curtain' ? 0.4 : -0.36,
    };
  },
);
$('safe').onclick = () => {
  guides = !guides;
  refresh();
};
const choices = new Map();
function address(freeze = !playing) {
  const u = new URL(location.href);
  u.search = '';
  u.searchParams.set('shot', id);
  u.searchParams.set('format', portrait ? 'portrait' : 'landscape');
  u.searchParams.set('light', $('light').value || params.get('light') || 'cloud');
  if (freeze) u.searchParams.set('t', time.toFixed(5));
  if (!pull) u.searchParams.set('focus', 'deep');
  if (guides) u.searchParams.set('guides', '1');
  return u.href;
}
function refresh() {
  $('guide').hidden = !guides || !portrait;
  $('safe').hidden = !portrait;
  $('safe').setAttribute('aria-pressed', String(guides));
  document.body.classList.toggle('tall', portrait);
  $('wide').setAttribute('aria-pressed', String(!portrait));
  $('tall').setAttribute('aria-pressed', String(portrait));
  $('focus').setAttribute('aria-pressed', String(pull));
  $('focus').textContent = pull ? 'Lens blur on' : 'Deep focus';
  $('play').textContent = playing ? 'Ⅱ' : '▶';
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
  $('result').textContent = '';
  history.replaceState(null, '', address());
  dirty = true;
  then = null;
  sync();
}
function choose() {
  const seq = shorts[id];
  $('cuts').hidden = !seq;
  $('cuts').replaceChildren();
  if (seq)
    for (const [at, lens] of seq.cuts) {
      const b = document.createElement('button');
      b.textContent = lens;
      b.title = 'Jump to ' + at + ' s';
      b.onclick = () => setTime(at);
      $('cuts').append(b);
    }
  length = seq ? seq.end : id === 'key' ? 12 : id === 'lane' ? 18.72 : id === 'orchard' ? 24 : 14.4;
  seek.max = length;
  time = Math.max(0, Math.min(length, time));
  $('shot').textContent = marks[id][0];
  $('note').textContent = marks[id][1];
  for (const [key, btn] of choices) btn.setAttribute('aria-current', String(id === key));
  const active = choices.get(id);
  if ($('marks').scrollWidth > $('marks').clientWidth)
    $('marks').scrollLeft = active.offsetLeft - $('marks').offsetLeft - 12;
  refresh();
}
for (const [key, [title]] of Object.entries(marks)) {
  const btn = document.createElement('button'),
    num = document.createElement('i');
  num.textContent = shorts[key] ? 'S0' + key.slice(-1) : String(choices.size - 4).padStart(2, '0');
  btn.append(num, title);
  btn.onclick = () => {
    if (locked) return;
    if (key === 'key' || id === 'key') {
      time = 0;
      playing = false;
    }
    if (shorts[key]) {
      portrait = true;
      time = 0;
      playing = false;
      if (scene) {
        $('light').value = shorts[key].look;
        scene.userData.light = shorts[key].look;
      }
    } else if (shorts[id]) time = 0;
    id = key;
    choose();
  };
  choices.set(key, btn);
  $('marks').append(btn);
}
function setTime(t) {
  if (locked) return;
  time = Math.min(length, Math.max(0, t));
  playing = false;
  refresh();
}
function toggle() {
  if (locked || !update) return;
  playing = !playing;
  if (playing && time >= length) time = 0;
  refresh();
}
$('wide').onclick = () => {
  portrait = false;
  refresh();
};
$('tall').onclick = () => {
  portrait = true;
  refresh();
};
$('play').onclick = canvas.onclick = toggle;
$('focus').onclick = () => {
  pull = !pull;
  refresh();
};
$('prev').onclick = () => setTime(time - 1 / 24);
$('next').onclick = () => setTime(time + 1 / 24);
seek.oninput = () => setTime(+seek.value);
$('copy').onclick = async () => {
  const url = address(true);
  try {
    await navigator.clipboard.writeText(url);
    $('result').textContent = 'Frame link copied. It opens paused.';
  } catch {
    $('result').textContent = url;
  }
};
document.addEventListener('keydown', (event) => {
  if (
    event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    event.target === seek ||
    event.target.tagName === 'SELECT'
  )
    return;
  if (event.code === 'Space' && !['BUTTON', 'A'].includes(event.target.tagName)) {
    event.preventDefault();
    toggle();
  }
  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
    event.preventDefault();
    setTime(time + (event.code === 'ArrowLeft' ? -1 : 1) / 24);
  }
});
document.addEventListener('visibilitychange', () => {
  then = null;
});
let slow = 0,
  reduced = false;
function draw(uhd = false) {
  const pose = framing(id, time, portrait);
  const width = uhd ? 3840 : playing && reduced ? 720 : matchMedia('(max-width: 650px)').matches ? 960 : 1280;
  const height = (width * 9) / 16,
    [w, h] = portrait ? [height, width] : [width, height];
  if (canvas.width !== w || canvas.height !== h) render.setSize(w, h, false);
  const gl = render.getContext();
  const sun = scene.userData.sun;
  const texels = uhd ? 4096 : playing && reduced ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== texels) {
    sun.shadow.mapSize.setScalar(texels);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
  if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h)
    throw Error('This device could not allocate the requested frame size.');
  cam.position.fromArray(pose.pos);
  cam.lookAt(...pose.aim);
  cam.fov = pose.fov;
  cam.aspect = w / h;
  // A virtual lens cutout clears the orchard immediately behind the curtain camera.
  const activeLens = pose.lens ?? id;
  flock(time, id === 'short4' && activeLens === 'towers');
  if (shorts[id]) {
    const part = shotAt(id, time).part;
    Array.from($('cuts').children).forEach((b, i) => b.setAttribute('aria-current', String(i === part)));
  }
  cam.near = activeLens === 'curtain' || (id === 'key' && time < 2) ? (1 - pose.pos[2]) * 0.91 : 0.025;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  scene.userData.quietLane = Boolean(shorts[id]) || ['key', 'curtain', 'towers', 'orchard'].includes(id);
  // Ease off the near-set haze as the long crane reaches the full spread.
  scene.userData.haze = 0.025 - 0.011 * T.MathUtils.smoothstep(cam.position.y, 3.5, 15.5);
  const actorTime = id === 'key' ? Math.min(time - 2 < 0 ? time + 5.2 : time - 2, 6.98) : time;
  scene.userData.lastKey =
    id === 'key' ? time : activeLens === 'citation' ? 8.13 + shotAt(id, time).u * 1.74 : null;
  update(2, pose.actor ?? actorTime, time);
  const distance = -new T.Vector3(...pose.focus).applyMatrix4(cam.matrixWorldInverse).z;
  lens(scene, cam, distance, pull ? pose.blur : 0, playing && reduced && !uhd);
  seek.value = time;
  $('time').textContent = time.toFixed(2) + ' / ' + length.toFixed(2) + ' s';
  dirty = false;
}
function loop(stamp) {
  if (!document.hidden && !locked) {
    if (playing) {
      if (!reduced && then !== null && stamp - then > 55 && ++slow >= 3) reduced = true;
      if (id === 'key' && sound) time = Math.min(length, score.currentTime);
      else if (then !== null) {
        time += Math.max(0, (stamp - then) / 1000);
        if (time >= length) {
          if (id === 'key') setTime(length);
          else time %= length;
        }
      }
    }
    if (dirty || playing) {
      draw();
      syncWind();
    }
    then = stamp;
  }
  requestAnimationFrame(loop);
}
$('still').onclick = async () => {
  if (!update || locked) return;
  playing = false;
  locked = true;
  refresh();
  for (const control of document.querySelectorAll('button,input,select')) control.disabled = true;
  try {
    $('result').textContent = 'Rendering frame…';
    draw(true);
    await canvasPNG(
      canvas,
      'Yemen-' + id + '-' + (portrait ? 'portrait' : 'landscape') + '-' + time.toFixed(3) + '.png',
    );
    $('result').textContent = 'Saved ' + canvas.width + ' × ' + canvas.height + ' PNG.';
  } catch (error) {
    $('result').textContent = '4K export failed. ' + error.message;
  } finally {
    locked = false;
    $('start').hidden = id !== 'key' || (time > 0 && time < length);
    dirty = true;
    for (const control of document.querySelectorAll('button,input,select')) control.disabled = false;
  }
};
choose();
try {
  const { makeSet } = await import('../src/set.js');
  render = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFSoftShadowMap;
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.04;
  scene = new T.Scene();
  scene.fog = new T.FogExp2('#ebcba4', 0.025);
  cam = new T.PerspectiveCamera(42, 16 / 9, 0.025, 120);
  lightMenu($('light'), scene, params);
  $('light').onchange = () => {
    scene.userData.light = $('light').value;
    history.replaceState(null, '', address());
    dirty = true;
  };
  update = makeSet(scene);
  flock = swifts(scene);
  lens = optics(render);
  draw();
  $('status').hidden = true;
  refresh();
  document.documentElement.dataset.ready = 'true';
  requestAnimationFrame(loop);
} catch (error) {
  $('status').textContent = 'Could not load the set. Check WebGL 2 and reload. ' + error.message;
  console.error(error);
}
