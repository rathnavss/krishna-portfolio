// Renders every Blueprint icon from the approved 1024x1024 PNG (blueprint-mark-1024.png).
// No redrawing: all sizes come from that file with sharp.
import sharp from 'sharp';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const icons = resolve(root, 'public/icons');
const SRC = resolve(icons, 'blueprint-mark-1024.png');

const meta = await sharp(SRC).metadata();
if (meta.format !== 'png' || meta.width !== 1024 || meta.height !== 1024) {
  throw new Error('blueprint-mark-1024.png must be a 1024x1024 PNG, got ' + meta.format + ' ' + meta.width + 'x' + meta.height);
}

// Average the outer 14px border of the art so the maskable padding blends into the same blue.
const { data, info } = await sharp(SRC).raw().toBuffer({ resolveWithObject: true });
const ch = info.channels;
let sr = 0, sg = 0, sb = 0, sn = 0;
const add = (x, y) => { const i = (y * info.width + x) * ch; sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; sn++; };
for (let y = 0; y < 14; y++) for (let x = 0; x < 1024; x++) add(x, y);
for (let y = 1010; y < 1024; y++) for (let x = 0; x < 1024; x++) add(x, y);
for (let y = 0; y < 1024; y++) { for (let x = 0; x < 14; x++) add(x, y); for (let x = 1010; x < 1024; x++) add(x, y); }
const BG = { r: Math.round(sr / sn), g: Math.round(sg / sn), b: Math.round(sb / sn), alpha: 1 };
const bgRgb = [BG.r, BG.g, BG.b];

async function render(size, out, flatten = true) {
  let img = sharp(SRC).resize(size, size, { kernel: 'lanczos3' });
  if (flatten) img = img.flatten({ background: BG });
  await img.png({ compressionLevel: 9 }).toFile(resolve(icons, out));
  console.log('wrote', out, size + 'x' + size);
}

await render(512, 'icon-512.png');
await render(192, 'icon-192.png');
await render(96, 'icon-96.png');
await render(32, 'favicon-32.png');
await render(180, 'apple-touch-icon.png');

// Maskable 512: the mark sits at 80% of a 1024 canvas (safe zone: central 80% circle) on a solid
// blueprint-blue field sampled from the art itself, then the whole canvas is scaled to 512.
const inner = 820;
const pad = Math.round((1024 - inner) / 2);
const padded = await sharp(SRC)
  .resize(inner, inner, { kernel: 'lanczos3' })
  .extend({ top: pad, bottom: pad, left: pad, right: pad, background: BG })
  .flatten({ background: BG })
  .png()
  .toBuffer();
await sharp(padded)
  .resize(512, 512, { kernel: 'lanczos3' })
  .png({ compressionLevel: 9 })
  .toFile(resolve(icons, 'icon-maskable-512.png'));
console.log('wrote icon-maskable-512.png 512x512 (80% safe padding, bg rgb ' + bgRgb.join(',') + ')');
