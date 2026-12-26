// Custom minimalist Swiss cross & cantonal bar icon for ch-quellensteuer (#f5f3ec ink on #2f5746 alpine green).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRect(u, v, x1, y1, x2, y2) {
  return u >= x1 && u <= x2 && v >= y1 && v <= y2;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // Clean Swiss cross in upper half + 3 stepped comparison bars below
      const crossH = inRect(u, v, 0.34, 0.25, 0.66, 0.35);
      const crossV = inRect(u, v, 0.45, 0.14, 0.55, 0.46);
      const bar1 = inRect(u, v, 0.20, 0.58, 0.44, 0.65);
      const bar2 = inRect(u, v, 0.20, 0.69, 0.64, 0.76);
      const bar3 = inRect(u, v, 0.20, 0.80, 0.80, 0.87);

      let color = 0x2f5746;
      if (crossH || crossV || bar2 || bar3) color = 0xf5f3ec;
      else if (bar1) color = 0xd9a441;

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
