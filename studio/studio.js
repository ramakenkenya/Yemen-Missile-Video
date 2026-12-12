import * as T from '../vendor/three.module.min.js';
import { framing, marks } from './views.js';
import { optics } from './optics.js';
import { windListen } from '../src/wind-listen.js';
import { canvasPNG } from '../src/capture.js';
const $ = (id) => document.getElementById(id);
const canvas = $('picture'),
  seek = $('seek'),
  params = new URLSearchParams(location.search);
let portrait = params.get('format') === 'portrait',
  id = Object.hasOwn(marks, params.get('shot')) ? params.get('shot') : 'desk';
let pull = params.get('focus') !== 'deep',
  playing = !params.has('t') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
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
const sync = windListen(
  $('wind'),
  () => time,
  () => playing && !locked,
);
const choices = new Map();
function address(freeze = !playing) {
  const u = new URL(location.href);
  u.search = '';
  u.searchParams.set('shot', id);
  if (portrait) u.searchParams.set('format', 'portrait');
  if (freeze) u.searchParams.set('t', time.toFixed(5));
  if (!pull) u.searchParams.set('focus', 'deep');
  return u.href;
}
function refresh() {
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
  length = id === 'lane' ? 18.72 : id === 'orchard' ? 24 : 14.4;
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
  num.textContent = String(choices.size + 1).padStart(2, '0');
  btn.append(num, title);
  btn.onclick = () => {
    if (locked) return;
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
  if (locked) return;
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
  if (event.altKey || event.metaKey || event.ctrlKey || event.target === seek) return;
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
function draw(uhd = false) {
  const pose = framing(id, time, portrait);
  const width = uhd ? 3840 : matchMedia('(max-width: 650px)').matches ? 960 : 1280;
  const height = (width * 9) / 16,
    [w, h] = portrait ? [height, width] : [width, height];
  if (canvas.width !== w || canvas.height !== h) render.setSize(w, h, false);
  const gl = render.getContext();
  if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h)
    throw Error('This device could not allocate the requested frame size.');
  cam.position.fromArray(pose.pos);
  cam.lookAt(...pose.aim);
  cam.fov = pose.fov;
  cam.aspect = w / h;
  // A virtual lens cutout clears the orchard immediately behind the curtain camera.
  cam.near = id === 'curtain' ? (1 - pose.pos[2]) * 0.91 : 0.025;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  scene.userData.quietLane = ['curtain', 'towers', 'orchard'].includes(id);
  // Ease off the near-set haze as the long crane reaches the full spread.
  scene.fog.density = 0.025 - 0.011 * T.MathUtils.smoothstep(cam.position.y, 3.5, 15.5);
  update(2, time, time);
  const distance = -new T.Vector3(...pose.focus).applyMatrix4(cam.matrixWorldInverse).z;
  lens(scene, cam, distance, pull ? pose.blur : 0);
  seek.value = time;
  $('time').textContent = time.toFixed(2) + ' / ' + length.toFixed(2) + ' s';
  dirty = false;
}
function loop(stamp) {
  if (!document.hidden && !locked) {
    if (playing && then !== null) time = (time + Math.min(0.12, (stamp - then) / 1000)) % length;
    if (dirty || playing) {
      draw();
      sync();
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
  for (const control of document.querySelectorAll('button,input')) control.disabled = true;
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
    dirty = true;
    for (const control of document.querySelectorAll('button,input')) control.disabled = false;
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
  update = makeSet(scene);
  lens = optics(render);
  draw();
  $('status').hidden = true;
  document.documentElement.dataset.ready = 'true';
  requestAnimationFrame(loop);
} catch (error) {
  $('status').textContent = 'Could not load the set. Check WebGL 2 and reload. ' + error.message;
  console.error(error);
}
