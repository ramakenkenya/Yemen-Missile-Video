import { shorts, composition } from './shorts.js';
import { glide, ease5 } from '../src/lens.js';
import { route } from '../src/porters.js';
export const marks = {
  ...Object.fromEntries(
    Object.entries(shorts).map(([key, row]) => [
      key,
      [
        row.name,
        'Short ' +
          key.slice(-1) +
          ' · ' +
          row.end +
          ' s picture study. The final voice and search card are added in the edit.',
      ],
    ]),
  ),
  key: ['The Last Key', '12 seconds · Watch the page catch the light. Listen for the final keystroke.'],
  desk: ['The exchange', 'The reader lifts the page. The editor pauses, looks up and nods.'],
  reader: [
    'Paper & hands',
    'A two-handed grip and a flexible free edge. Focus travels from the sheet to the reader.',
  ],
  editor: ['The reply', 'Watch the eyes move before the head. The keys fall quiet as the editor looks up.'],
  lane: ['Supply lane', 'Two workers pass between the orchard and the courtyard with closed cases.'],
  curtain: [
    'Behind the linen',
    'The silhouettes come from the same performers on the other side of the cloth.',
  ],
  orchard: ['Orchard wind', 'Foreground leaves, dry sediment and airborne dust respond to the same gust.'],
  reveal: ['The pullback', 'One continuous rise from the desk over the spine of the open report.'],
  towers: ['The courtyard', 'Plaster bands, timber divisions, coloured transoms and recessed windows.'],
};
export function framing(id, time, portrait) {
  if (Object.hasOwn(shorts, id)) return composition(id, time, portrait, framing);
  const period = id === 'lane' ? 18.72 : id === 'orchard' ? 24 : 14.4;
  const q = time % 7.2,
    k = (1 - Math.cos((time * 2 * Math.PI) / period)) / 2;
  const rack = ease5((q - 2.12) / 1.24) - ease5((q - 4.64) / 1.5);
  const view = (pos, aim, fov, focus = aim, blur = 3.2) => ({ pos, aim, fov, focus, blur });
  switch (id) {
    case 'key': {
      const at = time - 2;
      if (time < 2) {
        const j = ease5(time / 2);
        return view(
          [-3.82 - 0.16 * j, 1.15 - 0.09 * j, portrait ? -2.92 + 0.39 * j : -1.0 + 0.16 * j],
          [-3.88, portrait ? 1.55 : 1.02, 1],
          portrait ? 69 : 43,
          [-3.88, 1.04, 1],
          0.75,
        );
      }
      if (time < 2.83) return framing('desk', at, portrait);
      if (time < 4.25) return framing('reader', at, portrait);
      if (time < 5.58) return framing('editor', at, portrait);
      if (time < 6) return framing('reader', at, portrait);
      return framing('reveal', 2.8 + 7.2 * Math.min(1, (time - 6) / 3.38), portrait);
    }
    case 'desk':
      return portrait
        ? view(
            [-5.98 + 0.19 * k, 1.49, 3.08],
            [-4.18, 0.98, 2],
            60,
            [-4.85 + 1.97 * (1 - rack), 1.08, 2.02],
            1.1,
          )
        : view(
            [-4.16 + 0.45 * k, 1.32 + 0.09 * k, 4.25 - 0.22 * k],
            [-3.88, 0.94, 2.03],
            43,
            [-3.9, 1, 2.05],
            1.2,
          );
    case 'reader': {
      const down = 1 - ease5((q - 0.72) / 0.92) * (1 - ease5((q - 4.22) / 0.86));
      return view(
        portrait ? [-3.94, 1.34, 3.04 + 0.09 * k] : [-3.91 + 0.14 * k, 1.24, 3.12 + 0.125 * down],
        [portrait ? -3.09 : -3.037, 1.02 - 0.092 * down, 2.04],
        portrait ? 50 : 32 + 4 * down,
        [-3.29 + 0.36 * rack, 1.02 + 0.18 * rack, 2.03],
        6,
      );
    }
    case 'editor':
      return view(
        [-3.95 - 0.14 * k, 1.34, 2.99],
        [-4.76, 1.007, 2],
        portrait ? 46 : 35,
        [-4.52 - 0.34 * rack, 0.83 + 0.34 * rack, 2.04],
        5.2,
      );
    case 'lane': {
      const { x, z } = route(time / 0.52 + 3.7, 0);
      return view(
        [x + 0.46, 0.91 + 0.14 * k, z + (portrait ? 2.25 : 2.17)],
        [x + 0.014, 0.61, z],
        portrait ? 40 : 36,
        [x, 0.66, z],
        2.9,
      );
    }
    case 'curtain':
      return portrait
        ? view([-3.87, 1.08, -3.35], [-3.88, 0.96, 1], 70, undefined, 0)
        : view([-3.71 - 0.28 * k, 1.28, -1.33 + 0.26 * k], [-3.88, 0.94, 1], 52, undefined, 0.65);
    case 'orchard':
      return view(
        [0.62 + 0.32 * k, 0.74 + 0.51 * k, 0.35],
        [-1.32, 0.98, -1.86],
        portrait ? 59 : 41,
        [-0.61 - 0.77 * k, 0.95, -0.46 - 1.04 * k],
        3.7,
      );
    case 'towers':
      return view(
        [1.37 + 0.91 * k, 1.4 + 0.3 * k, 0.58],
        [3.58, 1.53, -2.43],
        portrait ? 58 : 51,
        undefined,
        1.2,
      );
    case 'reveal': {
      const t = time;
      const s = Math.min(t, 10);
      const a = glide(
        portrait
          ? [
              [0, -6.61, 1.47, 3.12, -4.32, 0.96, 2, 56],
              [2.8, -6.73, 1.62, 3.3, -4.32, 0.95, 2, 56],
              [5.1, -7.51, 3.65, 4.05, -4.19, 0.86, 1.96, 58],
              [8, -11.74, 10.42, 4.35, -2.33, 0.62, 0.34, 59],
              [10, -16.7, 15.5, 2.18, -1.64, 0.48, -0.48, 61],
            ]
          : [
              [0, -4.09, 1.26, 4.22, -3.88, 0.95, 2.01, 43],
              [2.8, -3.99, 1.35, 4.36, -3.88, 0.94, 2, 42],
              [5.1, -3.6, 3.51, 5.35, -3.22, 0.6, 1.51, 44],
              [8, -0.5, 8.66, 11.49, -0.16, 0.45, 0.17, 43],
              [10, 1.08, 9.12, 13.3, 0, 0.31, 0.1, 41],
            ],
        s,
      );
      return view(a.slice(0, 3), a.slice(3, 6), a[6], undefined, 1.1);
    }
    default:
      throw Error('Unknown camera');
  }
}
