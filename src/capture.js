import {Vector2} from '../vendor/three.module.min.js';

export const UHD_WIDTH = 3840;
export const UHD_HEIGHT = 2160;

export function downloadBlob(blob, filename) {
 const link = document.createElement('a');
 link.href = URL.createObjectURL(blob);
 link.download = filename;
 link.click();
 setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export function canvasPNG(canvas, filename) {
 return new Promise((resolve, reject) => {
  canvas.toBlob(blob => {
   if (!blob) return reject(new Error('The browser could not encode this frame.'));
   downloadBlob(blob, filename);
   resolve();
  }, 'image/png');
 });
}

export function assertUHD(renderer) {
 const {drawingBufferWidth, drawingBufferHeight} = renderer.getContext();
 if (drawingBufferWidth !== UHD_WIDTH || drawingBufferHeight !== UHD_HEIGHT) {
  throw new Error('This GPU could not allocate a 3840 × 2160 render surface.');
 }
}

export async function saveWalkFrame(renderer, scene, camera) {
 const {x: displayWidth, y: displayHeight} = renderer.getSize(new Vector2());
 const canvas = renderer.domElement;
 const pixelRatio = renderer.getPixelRatio();
 const {aspect, fov} = camera;
 let encoding;
 try {
  renderer.setPixelRatio(1);
  renderer.setSize(UHD_WIDTH, UHD_HEIGHT, false);
  assertUHD(renderer);
  camera.aspect = UHD_WIDTH / UHD_HEIGHT;
  // Keep the original composition inside the 16:9 frame, even in portrait.
  if (aspect > camera.aspect) {
   camera.fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * aspect / camera.aspect) * 180 / Math.PI;
  }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  encoding = canvasPNG(canvas, 'Yemen-set-frame-4K.png');
 } finally {
  renderer.setSize(displayWidth, displayHeight, false);
  renderer.setPixelRatio(pixelRatio);
  camera.aspect = aspect;
  camera.fov = fov;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
 }
 return encoding;
}
