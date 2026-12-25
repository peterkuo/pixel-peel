// Generates bespoke geometric Pixel Peel app icons (pure Node PNG encoder, zero dependencies).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function blend(bg, fg, a) {
  const r = Math.round(((bg >> 16) & 255) * (1 - a) + ((fg >> 16) & 255) * a);
  const g = Math.round(((bg >> 8) & 255) * (1 - a) + ((fg >> 8) & 255) * a);
  const b = Math.round((bg & 255) * (1 - a) + (fg & 255) * a);
  return (r << 16) | (g << 8) | b;
}

// 4x4 tactile studio tile motif: high-contrast matte charcoal base with warm chalk
// mosaic tiles and one crisp peeled corner block in signal vermilion (#e05a2b).
const GRID_COLORS = [
  [0x3a3f48, 0xede9df, 0xede9df, 0x2c3037],
  [0xede9df, 0x5c626d, 0x2c3037, 0xede9df],
  [0xede9df, 0xede9df, 0x5c626d, 0xe05a2b],
  [0x2c3037, 0x3a3f48, 0xe05a2b, 0xf6f3ec]
];

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.16;
  const span = n - pad * 2;
  const cells = 4;
  const cell = span / cells;
  const gap = Math.max(2, n * 0.022);
  const radius = Math.max(3, n * 0.026);
  const baseBg = 0x141619;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let color = baseBg;
      const lx = x + 0.5 - pad;
      const ly = y + 0.5 - pad;
      if (lx >= 0 && ly >= 0 && lx < span && ly < span) {
        const cx = Math.floor(lx / cell);
        const cy = Math.floor(ly / cell);
        const ix = lx - cx * cell;
        const iy = ly - cy * cell;
        const half = gap / 2;
        if (ix >= half && ix <= cell - half && iy >= half && iy <= cell - half) {
          const rx = ix - half;
          const ry = iy - half;
          const rw = cell - gap;
          const rh = cell - gap;
          const qx = Math.max(0, Math.abs(rx - rw / 2) - (rw / 2 - radius));
          const qy = Math.max(0, Math.abs(ry - rh / 2) - (rh / 2 - radius));
          const dist = Math.hypot(qx, qy) - radius;
          if (dist < 0.75) {
            const tile = GRID_COLORS[cy][cx];
            const alpha = dist <= -0.5 ? 1 : Math.max(0, Math.min(1, (0.75 - dist) / 1.25));
            // Subtle peeled corner diagonal accent on bottom-right tile (3,3)
            let finalTile = tile;
            if (cx === 3 && cy === 3) {
              const diag = (rx / rw) + (ry / rh);
              if (diag < 0.92) finalTile = 0xe05a2b; // vermilion peel flap
              else if (diag < 1.02) finalTile = 0x9c3515; // crisp paper fold shadow
              else finalTile = 0xf6f3ec; // bright chalk revealed underneath
            }
            // Crisp corner highlight border on inner "peeled" cue
            if (cx === 1 && cy === 1) {
              finalTile = 0x22262c;
            }
            color = blend(baseBg, finalTile, alpha);
          }
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
