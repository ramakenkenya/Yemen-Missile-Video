// Hand-painted contact shadows and local colour for the open folio.
import * as T from '../vendor/three.module.min.js';
import { contact } from './porters.js';
import { material } from './workshop.js';
import { gust } from './desert-wind.js';
const { sin, cos, PI } = Math;
export function furnish(scene, desk, { box, orb, beam, part, rand }) {
  const wood = '#77523c',
    chalk = '#f4dbb0';
  // Tin cup of tea, a saucer and the shadow under the folio.
  const mug = new T.Group();
  mug.position.set(-0.164, 0.674, -0.187);
  desk.add(mug);
  const glaze = new T.MeshStandardMaterial({ color: '#588681', roughness: 0.24 });
  function pottery(g, m, y) {
    const o = new T.Mesh(g, m);
    o.position.y = y;
    o.castShadow = o.receiveShadow = true;
    mug.add(o);
    return o;
  }
  pottery(new T.CylinderGeometry(0.081, 0.047, 0.012, 36), glaze, 0.006);
  pottery(new T.CylinderGeometry(0.048, 0.031, 0.091, 32), glaze, 0.054);
  pottery(new T.TorusGeometry(0.046, 0.003, 8, 40), material(chalk), 0.101).rotation.x = PI / 2;
  pottery(
    new T.CylinderGeometry(0.044, 0.044, 0.002, 36),
    new T.MeshStandardMaterial({ color: '#431e0c', roughness: 0.18 }),
    0.1,
  );
  pottery(new T.TorusGeometry(0.026, 0.006, 8, 22), glaze, 0.058).position.x = 0.046;
  mug.traverse((o) => {
    if (o.isMesh) o.layers.enable(6);
  });
  for (let [x, z, w, d] of [
    [-0.16, -0.19, 0.24, 0.21],
    [0.3, -0.25, 0.52, 0.36],
    [-0.63, 0, 0.47, 0.63],
  ])
    contact(scene, x - 3.88, 0.673, 2.02 + z, w, d, 0.68);
  for (let a of [-1, 1]) {
    contact(scene, -3.88 + a * 1.1, 0.152, 2.02, 0.84, 0.93, 0.66);
    for (let b of [-1, 1]) contact(scene, -3.88 + a * 0.68, 0.153, 2.02 + b * 0.386, 0.33, 0.31, 0.63);
  }
  const page = desk.getObjectByName('Handoff sheet');
  const penumbra = contact(scene, -3.29, 0.673, 2.02, 0.44, 0.36, 0.48);
  // Inlaid wood around the cloth and fine plaster medallions above the desk.
  for (let y of [1.513, 1.632]) box(wood, -3.88, y, 1.362, 3.28, 0.015, 0.014);
  for (let j = -13; j <= 13; j++) {
    box(chalk, -3.88 + j * 0.117, 1.576, 1.364, 0.063, 0.063, 0.012, 0, 0, PI / 4);
    box('#875337', -3.88 + j * 0.117, 1.576, 1.374, 0.032, 0.032, 0.007, 0, 0, PI / 4);
  }
  // Inlaid lane stops before the printed source, leaving a paper margin.
  box('#977656', 1.255, 0.009, 0.96, 6.05, 0.014, 1.58);
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 16; i++) {
      const x = -1.56 + i * 0.37 + 0.044 * (j % 2);
      box(
        ['#d1b893', '#c6a47a', '#d9b98f', '#d9be95'][Math.floor(rand() * 4)],
        x,
        0.017,
        0.357 + j * 0.3,
        0.367,
        0.006,
        0.298,
      );
    }
  }
  for (let i = 0; i < 170; i++) {
    const x = -1.72 + rand() * 5.95,
      z = (i % 2 ? 1.68 : 0.226) + 0.1 * (rand() - 0.5),
      r = 0.008 + rand() ** 3 * 0.039;
    orb(i % 2 ? '#b39875' : '#98724f', x, 0.018, z, r, r * 0.58, r * 0.72);
  }
  // Arched transoms, timber lattice, sills and stepped lime bands.
  for (const [x, z, w, d, h] of [
    [3.4, -2.65, 1.48, 1.28, 2.68],
    [4.82, -2.06, 1.36, 1.26, 2.14],
    [2.16, -2.87, 1.05, 1.06, 1.73],
    [5.8, -3.35, 1.27, 1.07, 2.83],
  ]) {
    const face = z + d / 2;
    for (const side of [-1, 1])
      for (let k = 0; k < Math.floor(h / 0.15); k++) {
        box(
          '#d9aa80',
          x + side * (w / 2 - 0.038),
          k * 0.15 + 0.08,
          face + 0.014,
          k % 2 ? 0.063 : 0.11,
          0.052,
          0.041,
        );
      }
    for (const col of [-1, 0, 1])
      for (let row = 0; row < Math.floor((h - 0.38) / 0.52); row++) {
        const xx = x + col * w * 0.28,
          yy = 0.55 + row * 0.51;
        box('#523829', xx, yy - 0.023, face + 0.041, 0.012, 0.218, 0.017);
        box(wood, xx, yy + 0.001, face + 0.047, 0.157, 0.01, 0.015);
        box('#e7c394', xx, yy - 0.157, face + 0.041, 0.252, 0.018, 0.087);
        for (let j = -2; j <= 2; j++) {
          const a = j * 0.66;
          orb(
            ['#548185', '#b17c45', '#7a4842'][(j + row + 3) % 3],
            xx + 0.052 * sin(a),
            yy + 0.134 + 0.044 * cos(a),
            face + 0.049,
            0.016,
            0.019,
            0.009,
          );
        }
        orb(chalk, xx, yy + 0.128, face + 0.052, 0.021, 0.02, 0.01);
      }
  }
  // Soft moving particles catch the light only in the workshop.
  const g = new T.BufferGeometry(),
    a = new Float32Array(180 * 3);
  for (let i = 0; i < a.length; i++) a[i] = rand();
  g.setAttribute('position', new T.BufferAttribute(a, 3));
  const motes = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, flow: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying float shine;uniform float t,flow;
    void main(){
     float f=fract(position.x+.016*t+.012*flow);
     vec3 p=vec3(-5.54+3.34*f,.30+position.y*1.41+.065*sin(2.*t+position.x*23.),1.48+position.z*1.41);
     vec4 v=modelViewMatrix*vec4(p,1.);
     shine=.44*sin(f*3.14159)*smoothstep(.1,.55,-v.z)*(.6+.4*sin(t+position.x*63.));
     gl_PointSize=clamp(3.8/max(.5,-v.z),1.,5.);gl_Position=projectionMatrix*v;
    }`,
      fragmentShader: `varying float shine;void main(){gl_FragColor=vec4(1.,.86,.58,shine*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  motes.frustumCulled = false;
  motes.name = 'Sunlit dust';
  scene.add(motes);
  const bounce = new T.PointLight('#ffd39c', 0.92, 3.22, 1.55);
  bounce.name="Desk light";bounce.position.set(-3.96, 1.89, 2.87);
  scene.add(bounce);
  return (t) => {
    const height = Math.max(0, page.position.y - 0.685);
    penumbra.position.x = desk.position.x + page.position.x + height * 0.44;
    penumbra.position.z = desk.position.z - height * 0.28;
    penumbra.scale.setScalar(1 + height * 1.8);
    penumbra.material.opacity = 0.53 / (1 + 22 * height);
    const wind = gust(t - 0.24);
    motes.material.uniforms.t.value = t;
    motes.material.uniforms.flow.value = wind;
    bounce.intensity = 0.96 - 0.13 * wind;
  };
}
// A single vertex transform is used in both the beauty pass and the shadow map.
export function windLeaves(o, clock) {
  const edit = (s) => {
    s.uniforms.breeze = clock;
    s.vertexShader =
      'uniform vec2 breeze;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   vec3 anchor=instanceMatrix[3].xyz;
   float phase=anchor.x*1.31+anchor.z*2.6+anchor.y*3.1;
   float wave=sin(2.24*breeze.x-phase)+.22*sin(5.3*breeze.x-3.4*phase);
   float flex=(.16+.84*uv.y)*(.18+breeze.y)*wave;
   transformed.y+=flex*.39;
   transformed.x+=flex*.27;
   float turn=.26*flex;
   transformed.xy=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*transformed.xy;
   transformed.x*=1.+.16*sin(phase*4.7);
   #include <project_vertex>`,
      );
  };
  o.material.onBeforeCompile = edit;
  o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  o.customDepthMaterial.onBeforeCompile = edit;
}
