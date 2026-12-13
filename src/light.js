// Light and air are evaluated at an absolute time so a paused frame can be reproduced.
import * as T from '../vendor/three.module.min.js';
import { gust } from './desert-wind.js';
import { deskBeat } from './desk-action.js';
export const looks = {
  morning: ['Morning', '#ffdaa1', '#ffe4b4', '#adcbe3', '#ffe1b7', 3.32, 1.38, 4.2, 0.022, 0.02, 0.9],
  cloud: ['Passing clouds', '#fff1d6', '#ddc8ac', '#8aa9c1', '#d1c5b9', 2.68, 1.18, 8, 0.025, 0.07, 0.85],
  dust: ['Dusty afternoon', '#ffdaab', '#eeae77', '#c5a88e', '#e3b589', 1.96, 1.16, 10, 0.067, 0.1, 0.74],
  dusk: ['Dusk', '#ff9e65', '#ff9053', '#575794', '#c48a7c', 1.64, 0.96, 2.8, 0.032, 0.85, 0.6],
  night: ['Night', '#9abaff', '#475779', '#0b1932', '#253750', 0.5, 0.36, 6, 0.033, 1.3, 0.36],
  interior: ['Interior focus', '#ffcf91', '#ad7953', '#283349', '#725141', 0.85, 0.49, 4, 0.035, 0.9, 0.52],
};
export function lightMenu(select, scene, query) {
  for (const [id, [name]] of Object.entries(looks)) select.add(new Option(name, id));
  select.value = Object.hasOwn(looks, query.get('light')) ? query.get('light') : 'cloud';
  scene.userData.light = select.value;
}
export function skyPhase(t) {
  return 0.5 + 0.32 * Math.cos((t * Math.PI) / 12 - 0.9) + 0.18 * Math.sin((t * Math.PI) / 6);
}
// A silk-screen of local twigs, projected through the weave rather than a screen overlay.
export function canopy() {
  const can = document.createElement('canvas');
  can.width = can.height = 512;
  const p = can.getContext('2d');
  p.fillStyle = 'white';
  p.fillRect(0, 0, 512, 512);
  let seed = 77;
  const r = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  p.strokeStyle = p.fillStyle = '#090909';
  p.lineCap = 'round';
  function twig(x, y, angle, len, d) {
    let u = x + Math.cos(angle) * len,
      v = y + Math.sin(angle) * len;
    p.lineWidth = 1 + d * d * 0.54;
    p.beginPath();
    p.moveTo(x, y);
    p.lineTo(u, v);
    p.stroke();
    if (d > 0)
      for (let s of [-1, 1]) twig(u, v, angle + s * (0.21 + 0.58 * r()), len * (0.64 + 0.22 * r()), d - 1);
    else
      for (let i = 0; i < 5; i++) {
        p.beginPath();
        p.ellipse(u + 39 * r() - 20, v + 34 * r() - 17, 5 + 5 * r(), 15 + 9 * r(), angle + 3 * r(), 0, 7);
        p.fill();
      }
  }
  twig(66, 540, -1.21, 133, 5);
  twig(512, 302, -2.68, 85, 4);
  twig(72, -30, 0.95, 75, 3);
  const tex = new T.CanvasTexture(can);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
// Use one continuous world-space field over the terrain, buildings, cloth and book.
function mottling(scene, field) {
  const visited = new Set();
  scene.traverse((o) => {
    const mat = o.material;
    if (!mat?.isMeshStandardMaterial || o.isSkinnedMesh || visited.has(mat) || mat.userData.glass) return;
    if (!(
      o.isInstancedMesh ||
      o.name === 'Solid desk top' ||
      o.name === 'Gathered woven curtain' ||
      o.name === 'Eroded sandstone' ||
      o.name === 'Mineral wash' ||
      o.name === 'Printed folio'
    ))
      return;
    visited.add(mat);
    const prior = mat.onBeforeCompile,
      key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + '-movingShade';
    mat.onBeforeCompile = (shader, renderer) => {
      prior.call(mat, shader, renderer);
      shader.uniforms.airField = field;
      shader.vertexShader =
        'varying vec3 paperWorld;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 place=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          place=instanceMatrix*place;
        #endif
        paperWorld=(modelMatrix*place).xyz;
        #include <project_vertex>`,
        );
      shader.fragmentShader =
        'varying vec3 paperWorld;uniform vec2 airField;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec2 q=paperWorld.xz+vec2(.65,-.34)*paperWorld.y;
        float p=q.x*.85+q.y*.46-airField.x;
        float swath=sin(p+.65*sin(q.y*1.4+p*.7))+.30*cos(2.1*q.y-p)+.13*sin(4.1*q.x+p);
        outgoingLight*=1.-airField.y*smoothstep(-.64,.69,swath)*vec3(1.,.89,.69);
        #include <opaque_fragment>`,
        );
    };
  });
}
export function lighting(scene, sun, hemi, windows) {
  const sky = scene.getObjectByName('Painted sky').material.uniforms;
  const linen = scene.getObjectByName('Closed backlit linen').material.uniforms;
  const lamp = scene.getObjectByName('Desk light');
  const page = scene.getObjectByName('Handoff sheet');
  const reflected = new T.PointLight('#ffe09e', 0, 1.22, 1.7);
  reflected.name = 'Light from the page';
  reflected.position.set(-4.48, 1.32, 2.18);
  scene.add(reflected);
  const field = { value: new T.Vector2() };
  mottling(scene, field);
  const depth = scene.fog?.density || 0.022;
  const arch = new T.PointLight('#ffad59', 0, 2.5, 1.8);
  arch.position.set(3.74, 0.7, -0.98);
  scene.add(arch);
  return (t, performance) => {
    const mode = scene.userData.light || 'cloud';
    const [, key, horizon, zenith, mist, power, fill, alt, density, lit, linenLevel] = looks[mode];
    const cloud = skyPhase(t),
      flow = gust(t - 0.21),
      moving = mode === 'cloud';
    const cover = moving ? 0.52 : mode === 'morning' ? 0.2 : 0.12;
    field.value.set(((t * Math.PI) / 12) * 2.0, cover);
    sun.position.set(mode === 'dusk' ? 9 : -9, alt, mode === 'dusk' ? -4 : 4);
    sun.color.set(key);
    sun.intensity = power * (1 - (moving ? 0.39 : 0.09) * cloud);
    hemi.color.set(
      mode === 'morning' ? '#e6efff' : mode === 'cloud' ? '#d6e6ff' : mode === 'dust' ? '#fff0dc' : '#93baff',
    );
    hemi.groundColor.set(lit > 0.5 ? '#866071' : '#c0906d');
    hemi.intensity = fill;
    sky.topColor.value.set(zenith);
    sky.lowColor.value.set(horizon);
    sky.air.value.set(t, cloud, lit);
    if (scene.fog?.isFogExp2) {
      scene.fog.color.set(mist);
      scene.fog.density = (((scene.userData.haze ?? depth) * density) / 0.025) * (1 + 0.23 * flow);
    }
    windows.forEach((pane, i) => (pane.emissiveIntensity = lit * [1.85, 0.55, 0.044, 1.12][i]));
    arch.intensity = lit * 0.72;
    linen.daylight.value.set(linenLevel, moving ? 0.68 : 0.34, flow);
    lamp.intensity = (mode === 'interior' ? 2.04 : mode === 'night' ? 1.15 : 0.88) - flow * 0.14;
    const b = deskBeat(performance),
      amount = b.lift * (1 - 0.94 * b.point);
    reflected.intensity = 0.16 * amount * (1 - 0.48 * lit);
    reflected.position.y = 1.24 + 0.13 * b.lift - 0.23 * b.point;
    page.material.userData.corner.value = (0.05 + 0.87 * b.lift) * (1 - 0.21 * b.point);
  };
}
