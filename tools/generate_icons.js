const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPng(width, height, drawFn) {
  const buffer = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const color = drawFn(x, y, width, height);
      buffer[idx] = color.r;
      buffer[idx + 1] = color.g;
      buffer[idx + 2] = color.b;
      buffer[idx + 3] = color.a;
    }
  }

  const scanlines = Buffer.alloc(height * (width * 4 + 1));
  let scanOffset = 0;
  for (let y = 0; y < height; y++) {
    scanlines[scanOffset++] = 0;
    const rowStart = y * width * 4;
    buffer.copy(scanlines, scanOffset, rowStart, rowStart + width * 4);
    scanOffset += width * 4;
  }

  const compressed = zlib.deflateSync(scanlines);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdrData),
    createChunk('IDAT', compressed),
    createChunk('IEND', Buffer.alloc(0))
  ]);
}

function createChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(12 + len);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crc = crc32(buf.subarray(4, 8 + len));
  buf.writeInt32BE(crc, 8 + len);
  return buf;
}

const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) | 0;
}

function drawHungarianBibleIcon(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Squircle icon shape
  const normX = Math.abs(dx) / (w * 0.45);
  const normY = Math.abs(dy) / (h * 0.45);
  const cornerDist = Math.pow(normX, 4) + Math.pow(normY, 4);

  if (cornerDist > 1.05) {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  // Border (Gold / Bronze Renaissance)
  if (cornerDist >= 0.88 && cornerDist <= 1.05) {
    const angle = Math.atan2(dy, dx);
    const goldGrad = 0.5 + 0.5 * Math.sin(angle * 2);
    return {
      r: Math.round(195 + goldGrad * 45),
      g: Math.round(155 + goldGrad * 40),
      b: Math.round(45 + goldGrad * 50),
      a: 255
    };
  }

  // Background deep forest green / ink
  const grad = Math.min(1, Math.max(0, (y / h) * 0.7 + (dist / (w * 0.6)) * 0.3));
  let r = Math.round(14 + grad * 12);
  let g = Math.round(35 + grad * 25);
  let b = Math.round(24 + grad * 15);
  let a = 255;

  // Thin inner gold ring
  const ringDist = Math.abs(dist - w * 0.38);
  if (ringDist < w * 0.012) {
    return { r: 218, g: 175, b: 58, a: 220 };
  }

  // Open Book (Bible) drawing
  // Book dimensions: width ~ 0.54w, height ~ 0.36h, centered slightly below center
  const bw = w * 0.54;
  const bh = h * 0.36;
  const bx = cx - bw / 2;
  const by = cy - bh / 2 + h * 0.02;

  if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
    const relX = (x - bx) / bw; // 0..1
    const relY = (y - by) / bh; // 0..1

    // Spine at relX = 0.5
    const spineDist = Math.abs(relX - 0.5);

    // Book page curve
    const pageCurve = 0.08 * Math.sin(relX * Math.PI);
    if (relY >= pageCurve && relY <= 0.95 - pageCurve * 0.5) {
      if (spineDist < 0.02) {
        // Dark center spine shadow
        return { r: 60, g: 45, b: 30, a: 255 };
      }

      // Page parchment background
      const pageGrad = 0.85 + 0.15 * Math.cos(spineDist * Math.PI);
      let pr = Math.round(248 * pageGrad);
      let pg = Math.round(242 * pageGrad);
      let pb = Math.round(226 * pageGrad);

      // Lines of scripture text simulation
      const lineSpacing = 0.13;
      const lineY = (relY - 0.12) % lineSpacing;
      if (lineY > 0.03 && lineY < 0.07 && spineDist > 0.06 && spineDist < 0.44) {
        // Text line (dark ink)
        pr = Math.round(pr * 0.35);
        pg = Math.round(pg * 0.35);
        pb = Math.round(pb * 0.35);
      }

      return { r: pr, g: pg, b: pb, a: 255 };
    }
  }

  // Above the book: Cross & Star of Bethlehem / Vizsoly light
  const topDy = y - (cy - h * 0.24);
  const topDx = x - cx;
  const topDist = Math.sqrt(topDx * topDx + topDy * topDy);

  // Small Latin Cross or Chi-Rho star
  if (Math.abs(topDx) < w * 0.015 && Math.abs(topDy) < h * 0.08) {
    return { r: 245, g: 215, b: 110, a: 255 }; // Vertical bar
  }
  if (Math.abs(topDy + h * 0.02) < h * 0.015 && Math.abs(topDx) < w * 0.05) {
    return { r: 245, g: 215, b: 110, a: 255 }; // Horizontal crossbar
  }

  return { r, g, b, a };
}

// Generate files
const baseDir = path.resolve(__dirname, '..');
const imgDir = path.join(baseDir, 'app', 'src', 'main', 'assets', 'www', 'img');
fs.mkdirSync(imgDir, { recursive: true });

// 1. Web Seal
const sealBuffer = createPng(192, 192, drawHungarianBibleIcon);
fs.writeFileSync(path.join(imgDir, 'karoli_seal.png'), sealBuffer);
console.log('Criado: app/src/main/assets/www/img/karoli_seal.png (192x192)');

// 2. Android mipmaps
const mipmaps = [
  { dir: 'mipmap-mdpi', size: 48 },
  { dir: 'mipmap-hdpi', size: 72 },
  { dir: 'mipmap-xhdpi', size: 96 },
  { dir: 'mipmap-xxhdpi', size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 }
];

for (const m of mipmaps) {
  const mDir = path.join(baseDir, 'app', 'src', 'main', 'res', m.dir);
  fs.mkdirSync(mDir, { recursive: true });
  const buf = createPng(m.size, m.size, drawHungarianBibleIcon);
  fs.writeFileSync(path.join(mDir, 'ic_launcher.png'), buf);
  fs.writeFileSync(path.join(mDir, 'ic_launcher_round.png'), buf);
  fs.writeFileSync(path.join(mDir, 'ic_launcher_foreground.png'), buf);
  console.log(`Criado ícones em ${m.dir} (${m.size}x${m.size})`);
}

