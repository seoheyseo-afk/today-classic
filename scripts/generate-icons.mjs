import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const BG = [0x6f, 0x87, 0x96, 0xff];
const COVER = [0xf7, 0xf5, 0xf0, 0xff];
const DETAIL = [0x43, 0x59, 0x67, 0xff];
const BOOKMARK = [0x96, 0x6f, 0x6f, 0xff];

const icons = [
  ["public/icons/favicon-32.png", 32],
  ["public/icons/apple-touch-icon.png", 180],
  ["public/icons/app-icon-192.png", 192],
  ["public/icons/app-icon-512.png", 512],
];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);

  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));

  return Buffer.concat([length, typeBuffer, data, crc]);
}

function writePng(path, width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const srcStart = y * width * 4;
    const destStart = y * (width * 4 + 1);
    raw[destStart] = 0;
    rgba.copy(raw, destStart + 1, srcStart, srcStart + width * 4);
  }

  writeFileSync(
    path,
    Buffer.concat([
      signature,
      chunk("IHDR", ihdr),
      chunk("IDAT", deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

function setPixel(buffer, size, x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const offset = (y * size + x) * 4;
  buffer[offset] = color[0];
  buffer[offset + 1] = color[1];
  buffer[offset + 2] = color[2];
  buffer[offset + 3] = color[3];
}

function fillRect(buffer, size, x, y, width, height, color) {
  for (let py = Math.max(0, y); py < Math.min(size, y + height); py += 1) {
    for (let px = Math.max(0, x); px < Math.min(size, x + width); px += 1) {
      setPixel(buffer, size, px, py, color);
    }
  }
}

function fillRoundedRect(buffer, size, x, y, width, height, radius, color) {
  const right = x + width;
  const bottom = y + height;

  for (let py = Math.max(0, y); py < Math.min(size, bottom); py += 1) {
    for (let px = Math.max(0, x); px < Math.min(size, right); px += 1) {
      const dx = px < x + radius ? x + radius - px : px >= right - radius ? px - (right - radius - 1) : 0;
      const dy = py < y + radius ? y + radius - py : py >= bottom - radius ? py - (bottom - radius - 1) : 0;

      if (dx * dx + dy * dy <= radius * radius) {
        setPixel(buffer, size, px, py, color);
      }
    }
  }
}

function fillPolygon(buffer, size, points, color) {
  const minY = Math.max(0, Math.floor(Math.min(...points.map((point) => point[1]))));
  const maxY = Math.min(size - 1, Math.ceil(Math.max(...points.map((point) => point[1]))));

  for (let y = minY; y <= maxY; y += 1) {
    const intersections = [];

    for (let i = 0; i < points.length; i += 1) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];

      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        intersections.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }

    intersections.sort((a, b) => a - b);
    for (let i = 0; i < intersections.length; i += 2) {
      const start = Math.max(0, Math.ceil(intersections[i]));
      const end = Math.min(size - 1, Math.floor(intersections[i + 1]));
      for (let x = start; x <= end; x += 1) {
        setPixel(buffer, size, x, y, color);
      }
    }
  }
}

function fillCircle(buffer, size, cx, cy, radius, color) {
  const minX = Math.max(0, Math.floor(cx - radius));
  const maxX = Math.min(size - 1, Math.ceil(cx + radius));
  const minY = Math.max(0, Math.floor(cy - radius));
  const maxY = Math.min(size - 1, Math.ceil(cy + radius));
  const radiusSq = radius * radius;

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= radiusSq) {
        setPixel(buffer, size, x, y, color);
      }
    }
  }
}

function drawThickLine(buffer, size, x1, y1, x2, y2, width, color) {
  const radius = width / 2;
  const minX = Math.max(0, Math.floor(Math.min(x1, x2) - radius));
  const maxX = Math.min(size - 1, Math.ceil(Math.max(x1, x2) + radius));
  const minY = Math.max(0, Math.floor(Math.min(y1, y2) - radius));
  const maxY = Math.min(size - 1, Math.ceil(Math.max(y1, y2) + radius));
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSq));
      const closestX = x1 + t * dx;
      const closestY = y1 + t * dy;
      const distanceX = x - closestX;
      const distanceY = y - closestY;

      if (distanceX * distanceX + distanceY * distanceY <= radius * radius) {
        setPixel(buffer, size, x, y, color);
      }
    }
  }

  fillCircle(buffer, size, x1, y1, radius, color);
  fillCircle(buffer, size, x2, y2, radius, color);
}

function render(size) {
  const scale = 4;
  const sourceSize = size * scale;
  const source = Buffer.alloc(sourceSize * sourceSize * 4);
  const unit = sourceSize / 512;
  const scaled = (value) => Math.round(value * unit);

  fillRect(source, sourceSize, 0, 0, sourceSize, sourceSize, BG);
  fillRoundedRect(source, sourceSize, scaled(138), scaled(94), scaled(236), scaled(324), scaled(31), DETAIL);
  fillRoundedRect(source, sourceSize, scaled(157), scaled(114), scaled(198), scaled(284), scaled(18), COVER);
  fillPolygon(
    source,
    sourceSize,
    [
      [scaled(282), scaled(114)],
      [scaled(325), scaled(114)],
      [scaled(325), scaled(218)],
      [scaled(303.5), scaled(199.5)],
      [scaled(282), scaled(218)],
    ],
    BOOKMARK,
  );
  drawThickLine(source, sourceSize, scaled(202), scaled(136), scaled(202), scaled(380), scaled(10), DETAIL);
  drawThickLine(source, sourceSize, scaled(232), scaled(360), scaled(320), scaled(360), scaled(10), DETAIL);

  const output = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const offset = (y * size + x) * 4;
      const sums = [0, 0, 0, 0];

      for (let sy = 0; sy < scale; sy += 1) {
        for (let sx = 0; sx < scale; sx += 1) {
          const sourceOffset = ((y * scale + sy) * sourceSize + x * scale + sx) * 4;
          sums[0] += source[sourceOffset];
          sums[1] += source[sourceOffset + 1];
          sums[2] += source[sourceOffset + 2];
          sums[3] += source[sourceOffset + 3];
        }
      }

      output[offset] = Math.round(sums[0] / 16);
      output[offset + 1] = Math.round(sums[1] / 16);
      output[offset + 2] = Math.round(sums[2] / 16);
      output[offset + 3] = Math.round(sums[3] / 16);
    }
  }

  return output;
}

for (const [path, size] of icons) {
  writePng(path, size, size, render(size));
}
