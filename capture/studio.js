import {makeFilm} from '../film/scene.js';
import {duration, scenes} from '../film/timeline.js';
import {canvasPNG, downloadBlob, UHD_HEIGHT, UHD_WIDTH} from '../src/capture.js';
import {makeWebM} from './webm.js';

const byId = id => document.getElementById(id);
const shot = byId('shot'), start = byId('start'), end = byId('end'), time = byId('time');
const video = byId('video'), still = byId('still'), cancel = byId('cancel');
const rate = byId('rate'), captions = byId('captions'), status = byId('status-text'), progress = byId('progress');
const yieldToBrowser = () => new Promise(resolve => requestAnimationFrame(resolve));
let paintPreview, paintUHD, exportCanvas, supported = false, cancelled = false;
const choices = [...scenes, {id:'full', title:'Full film', start:0, end:duration}];
for (const scene of choices) shot.add(new Option(scene.title, scene.id));

function paint() {
 const seconds = Number(time.value);
 byId('clock').value = `${seconds.toFixed(3)} s`;
 paintPreview(seconds);
}

function selectShot() {
 const scene = choices.find(item => item.id === shot.value);
 start.value = scene.start;
 end.value = scene.end;
 time.value = scene.start;
 paint();
}

function config(fps) {
 return {
  codec:'vp09.00.51.08', width:UHD_WIDTH, height:UHD_HEIGHT,
  framerate:fps, bitrate:24_000_000, latencyMode:'realtime'
 };
}

async function checkEncoder() {
 const query = config(Number(rate.value));
 supported = false;
 if ('VideoEncoder' in globalThis && 'VideoFrame' in globalThis) {
  try { supported = (await VideoEncoder.isConfigSupported(query)).supported; }
  catch { supported = false; }
 }
 video.disabled = !supported;
 status.textContent = supported ? 'Ready to render.' :
  '4K PNG export is available. For video, use a browser with 4K VP9 WebCodecs support, such as desktop Chrome.';
}

function stage() {
 if (!paintUHD) {
  exportCanvas = document.createElement('canvas');
  exportCanvas.width = UHD_WIDTH;
  exportCanvas.height = UHD_HEIGHT;
  paintUHD = makeFilm(exportCanvas, {captions:() => captions.checked}).catch(error => {
   paintUHD = null;
   throw error;
  });
 }
 return paintUHD;
}

function lock(busy) {
 for (const input of [shot, start, end, time, rate, captions, still]) input.disabled = busy;
 video.disabled = busy || !supported;
}

function exportName() {
 return `Yemen-${shot.value}-${Number(time.value).toFixed(3)}s-4K`;
}

shot.onchange = selectShot;
time.oninput = paint;
captions.onchange = paint;
rate.onchange = checkEncoder;
cancel.onclick = () => {cancelled = true;};

still.onclick = async () => {
 lock(true);
 status.textContent = 'Rendering 4K frame…';
 try {
  const draw = await stage();
  draw(Number(time.value));
  await canvasPNG(exportCanvas, exportName()+'.png');
  status.textContent = '4K PNG downloaded.';
 } catch (error) {status.textContent = error.message;}
 finally {lock(false);}
};

video.onclick = async () => {
 const from = Number(start.value), to = Number(end.value), fps = Number(rate.value);
 if (!start.value || !end.value || from < 0 || to > duration || to <= from) {
  status.textContent = `Choose a start and end between 0 and ${duration} seconds.`;
  return;
 }
 lock(true);
 cancelled = false;
 progress.hidden = false;
 progress.value = 0;
 cancel.hidden = false;
 status.textContent = 'Preparing the 4K renderer…';
 let encoder;
 try {
  const draw = await stage();
  if (cancelled) return;
  const chunks = [];
  let encoderError;
  encoder = new VideoEncoder({
   output(chunk) {
    const bytes = new Uint8Array(chunk.byteLength);
    chunk.copyTo(bytes);
    chunks.push({timestamp:chunk.timestamp, key:chunk.type==='key', bytes});
   },
   error(error) {encoderError = error;}
  });
  encoder.configure(config(fps));
  const frameCount = Math.max(1, Math.ceil((to-from)*fps-1e-6));
  for (let frame = 0; frame < frameCount; frame++) {
   while (encoder.encodeQueueSize >= 3 && !cancelled && !encoderError) await yieldToBrowser();
   if (encoderError) throw encoderError;
   if (cancelled) return;
   draw(from+frame/fps);
   const timestamp = Math.round(frame * 1_000_000 / fps);
   const next = Math.round((frame+1) * 1_000_000 / fps);
   const image = new VideoFrame(exportCanvas, {timestamp, duration:next-timestamp});
   try {encoder.encode(image, {keyFrame:frame % (2*fps)===0});}
   finally {image.close();}
   progress.value = (frame+1)/frameCount;
   status.textContent = `Rendering frame ${frame+1} of ${frameCount} at ${fps} fps…`;
   await yieldToBrowser();
  }
  await encoder.flush();
  if (encoderError) throw encoderError;
  if (cancelled) return;
  if (chunks.length !== frameCount) throw new Error('The encoder dropped frames. Try a shorter range or a lower frame rate.');
  chunks.sort((a,b) => a.timestamp-b.timestamp);
  const file = makeWebM(chunks, UHD_WIDTH, UHD_HEIGHT, fps, frameCount);
  downloadBlob(file, `Yemen-${shot.value}-${from}s-${to}s-4K-${fps}fps.webm`);
  status.textContent = '4K video downloaded.';
 } catch (error) {status.textContent = error.message;}
 finally {
  if (encoder && encoder.state !== 'closed') encoder.close();
  if (cancelled) status.textContent = 'Render cancelled.';
  cancel.hidden = true;
  progress.hidden = true;
  lock(false);
 }
};

try {
 time.max = duration;
 start.max = end.max = duration;
 paintPreview = await makeFilm(byId('preview'), {captions:() => captions.checked});
 const requested = new URLSearchParams(location.search).get('shot');
 if (choices.some(scene => scene.id === requested)) shot.value = requested;
 selectShot();
 lock(false);
 await checkEncoder();
 document.documentElement.dataset.ready='true';
} catch (error) {
 status.textContent = `Could not open the set. ${error.message}`;
}
