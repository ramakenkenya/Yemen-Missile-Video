import * as T from '../vendor/three.module.min.js';
import { ease5 } from '../src/lens.js';

// Times are editorial marks, not transcriptions. The 3.2 s search card runs after these plates in the edit.
// [source cut, lens, initial travel time, final travel time]. A reverse crane never reverses the actors.
export const shorts = {
  short1: {
    name: 'Within Hours',
    look: 'cloud',
    end: 9.5,
    cuts: [
      [0, 'curtain', 0, 2],
      [2, 'keys', 0, 1],
      [3.67, 'editor', 2, 4],
      [6, 'reader', 2, 4],
      [7.63, 'desk', 1, 4],
    ],
  },
  short2: {
    name: 'Three Jobs',
    look: 'interior',
    end: 9,
    cuts: [
      [0, 'editor', 0, 2],
      [1.67, 'folio', 0, 1],
      [3.33, 'desk', 1, 3.5],
      [5.5, 'reveal', 2.8, 10],
    ],
  },
  short3: {
    name: 'Offline',
    look: 'night',
    end: 9.75,
    cuts: [
      [0, 'reveal', 10, 3],
      [3.75, 'keys', 0, 1],
      [5.63, 'editor', 2, 4],
      [7.25, 'windows', 0, 1],
    ],
  },
  short4: {
    name: 'Three Programmes',
    look: 'dusk',
    end: 9.5,
    cuts: [
      [0, 'towers', 0, 4.8],
      [2.25, 'windows', 0, 1],
      [3.83, 'orchard', 2, 5],
      [5.33, 'curtain', 1, 2.5],
      [6.83, 'desk', 2, 6],
    ],
  },
  short5: {
    name: 'The Fine Print',
    look: 'morning',
    end: 9,
    cuts: [
      [0, 'folio', 0, 1],
      [1.83, 'reader', 2.2, 4.4],
      [4.5, 'reveal', 2.8, 10],
      [7.58, 'citation', 0, 1],
    ],
  },
};
export function shotAt(id, time) {
  const row = shorts[id];
  if (!row) return null;
  const i = row.cuts.findLastIndex(([at]) => at <= Math.max(time, 0));
  const [at, lens, start, end] = row.cuts[i],
    until = row.cuts[i + 1]?.[0] ?? row.end;
  const u = T.MathUtils.clamp((time - at) / (until - at), 0, 1);
  return { lens, travel: start + u * (end - start), part: i, at, until, u };
}
export function composition(id, t, tall, framing) {
  const cut = shotAt(id, t),
    { lens, travel, u } = cut;
  const j = ease5(u);
  let pose;
  switch (lens) {
    case 'keys':
      pose = {
        pos: [-4.99 + 0.06 * j, 1.055 - 0.078 * j, 2.48],
        aim: [-4.535, 0.739, 2.042],
        focus: [-4.57, 0.698 + 0.06 * j, 2.1],
        fov: tall ? 49 : 35,
        blur: 3.4,
      };
      break;
    case 'folio':
      pose = {
        pos: [-2.91 - 0.066 * j, 1.255, 2.548 - 0.055 * j],
        aim: [-3.298, 1.005, 2.021],
        focus: [-3.292, 1.012, 2.021],
        fov: tall ? 57 : 40,
        blur: 2.9,
      };
      break;
    case 'citation':
      pose = {
        pos: [2.82, 5.87 - 0.35 * j, 3.88],
        aim: [2.79, 0.015, 2.85],
        focus: [2.78, 0.02, 2.91],
        fov: tall ? 62 : 28,
        blur: 1.2,
      };
      break;
    case 'windows':
      pose = {
        pos: [2.29 + 0.48 * j, 1.34 + 0.42 * j, -0.61],
        aim: [3.39, 1.73 + 0.21 * j, -2.02],
        focus: [3.39, 1.65, -2.02],
        fov: tall ? 56 : 40,
        blur: 1.25,
      };
      break;
    default:
      pose = framing(lens, travel, tall);
      if (lens === 'curtain') {
        pose.pos[0] += 0.23 * (j - 0.5);
        pose.aim[1] += 0.06 * j;
      }
      if (lens === 'editor' || lens === 'reader') pose.fov -= 3.5 * j;
  }
  return {
    ...pose,
    lens,
    actor:
      lens === 'folio'
        ? 1.68 + 1.41 * u
        : lens === 'keys'
          ? 0.36 + 1.98 * u
          : lens === 'reader' || lens === 'editor'
            ? travel
            : t,
  };
}

// Thin folded card swifts. A separate clock ensures a frame is identical after seeking.
export function swifts(scene) {
  const flock = new T.Group();
  flock.name = 'Folded paper swifts';
  scene.add(flock);
  const paper = new T.MeshStandardMaterial({ color: 0x4e3a32, side: T.DoubleSide, roughness: 1 });
  const wing = new T.BufferGeometry();
  wing.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, 0, 0.082, 0.013, 0.028, 0.152, -0.003, 0.101, 0, 0, 0, 0.152, -0.003, 0.101, 0.052, -0.006,
        0.063,
      ],
      3,
    ),
  );
  wing.computeVertexNormals();
  for (let i = 0; i < 5; i++) {
    const bird = new T.Group();
    flock.add(bird);
    for (const side of [1, -1]) {
      const half = new T.Mesh(wing, paper);
      half.scale.x = side;
      half.castShadow = true;
      bird.add(half);
    }
    const body = new T.Mesh(new T.ConeGeometry(0.021, 0.122, 5), paper);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.032;
    bird.add(body);
    bird.rotation.y = -Math.PI / 2 + 0.14 * i;
    bird.scale.setScalar(1 - 0.077 * i);
  }
  return (t, enabled) => {
    flock.visible = enabled;
    if (!enabled) return;
    flock.children.forEach((bird, i) => {
      const phase = t * 9 + i * 2.4;
      bird.position.set(
        2.28 + 1.41 * t - 0.31 * i,
        2.58 + 0.13 * (i % 3) + 0.13 * Math.sin(t * 2 + i) + t * 0.15,
        -1.85 - 0.21 * i + 0.23 * Math.sin(t),
      );
      const flap = Math.sin(phase) * 0.62 * (1 - ease5((t - 0.86 - i * 0.1) / 0.43)) + 0.13;
      bird.children[0].rotation.z = flap;
      bird.children[1].rotation.z = -flap;
    });
  };
}
