// Generates the app icons (public/icon-192.png, public/icon-512.png) with no dependencies:
// a blue square with a small white graph (3 nodes + edges). Run: npm run icons
import fs from 'node:fs';
import zlib from 'node:zlib';

const BG = [59, 91, 219];
const FG = [255, 255, 255];
const nodes = [[0.5, 0.3], [0.3, 0.68], [0.7, 0.68]];
const edges = [[0, 1], [0, 2], [1, 2]];

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) / size, py = (y + 0.5) / size;
      const onNode = nodes.some(([nx, ny]) => Math.hypot(px - nx, py - ny) < 0.08);
      const onEdge = edges.some(([a, b]) => distToSegment(px, py, nodes[a], nodes[b]) < 0.022);
      const col = onNode || onEdge ? FG : BG;
      col.forEach((v, i) => (raw[y * (size * 3 + 1) + 1 + x * 3 + i] = v));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

fs.mkdirSync('public', { recursive: true });
for (const s of [192, 512]) fs.writeFileSync(`public/icon-${s}.png`, png(s));
console.log('icons written to public/');
