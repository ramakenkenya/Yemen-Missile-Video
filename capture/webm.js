// Minimal WebM writer for one VP9 video track, with millisecond timestamps.
function hex(value) {
 return Uint8Array.from(value.match(/../g), octet => parseInt(octet, 16));
}

function number(value, length = 0) {
 const bytes = [];
 do {
  bytes.unshift(value % 256);
  value = Math.floor(value / 256);
 } while (value);
 while (bytes.length < length) bytes.unshift(0);
 return Uint8Array.from(bytes);
}

function vint(value) {
 for (let width = 1; width <= 8; width++) {
  if (value < 2 ** (7 * width) - 1) return number(value + 2 ** (7 * width), width);
 }
 throw new RangeError('WebM element is too large.');
}

function element(id, ...parts) {
 const size = parts.reduce((sum, part) => sum + (part.byteLength ?? part.size), 0);
 return new Blob([hex(id), vint(size), ...parts]);
}

const uint = (id, value) => element(id, number(value));
const str = (id, value) => element(id, new TextEncoder().encode(value));

export function makeWebM(chunks, width, height, fps, frameCount) {
 const header = element('1A45DFA3',
  uint('4286', 1), uint('42F7', 1), uint('42F2', 4), uint('42F3', 8),
  str('4282', 'webm'), uint('4287', 4), uint('4285', 2));
 const duration = new DataView(new ArrayBuffer(8));
 duration.setFloat64(0, frameCount * 1000 / fps);
 const info = element('1549A966', uint('2AD7B1', 1_000_000),
  element('4489', duration.buffer), str('4D80', 'Yemen 4K export'), str('5741', 'Yemen 4K export'));
 const video = element('E0', uint('B0', width), uint('BA', height), uint('9A', 2));
 const entry = element('AE', uint('D7', 1), uint('73C5', 1), uint('83', 1),
  uint('23E383', Math.round(1_000_000_000 / fps)), str('86', 'V_VP9'), video);
 const tracks = element('1654AE6B', entry);

 const clusters = [];
 const cues = [];
 let clusterBytes = info.size + tracks.size;
 let timecode, blocks;
 function finishCluster() {
  if (!blocks) return;
  const cluster = element('1F43B675', uint('E7', timecode), ...blocks);
  const position = element('B7', uint('F7', 1), uint('F1', clusterBytes));
  cues.push(element('BB', uint('B3', timecode), position));
  clusters.push(cluster);
  clusterBytes += cluster.size;
 }
 for (const chunk of chunks) {
  const ms = Math.round(chunk.timestamp / 1000);
  if (chunk.key || timecode === undefined) {
   finishCluster();
   timecode = ms;
   blocks = [];
  }
  const delta = ms - timecode;
  const prefix = new Uint8Array([0x81, delta >> 8, delta & 255, chunk.key ? 0x80 : 0]);
  blocks.push(element('A3', prefix, chunk.bytes));
 }
 finishCluster();
 const segment = element('18538067', info, tracks, ...clusters, element('1C53BB6B', ...cues));
 return new Blob([header, segment], {type: 'video/webm'});
}
