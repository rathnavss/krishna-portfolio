// Builds every Pulse app icon from one pulse-line mark.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const out = 'public/icons';
mkdirSync(out, { recursive: true });

const MINT = '#cfe3d6';
const GREEN = '#1c312c';
const pulse = (x1 = 86, x2 = 418, y = 268, scale = 1) => {
  const cx = 256;
  const pts = [
    [x1, y], [166, y], [199, 206], [245, 338], [293, 146], [334, y], [x2, y],
  ].map(([x, yy]) => [cx + (x - cx) * scale, 268 + (yy - 268) * scale]);
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
};

const defs = `
  <defs>
    <radialGradient id="g" cx="50%" cy="30%" r="85%">
      <stop offset="0" stop-color="#2b4a41"/>
      <stop offset="0.55" stop-color="${GREEN}"/>
      <stop offset="1" stop-color="#142621"/>
    </radialGradient>
    <filter id="glow" x="-40%" y="-80%" width="180%" height="260%">
      <feGaussianBlur stdDeviation="15"/>
    </filter>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#0b1714" flood-opacity=".28"/>
    </filter>
  </defs>`;

function anySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    ${defs}
    <rect x="14" y="14" width="484" height="484" rx="112" fill="url(#g)" filter="url(#soft)"/>
    <rect x="26" y="26" width="460" height="460" rx="102" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="3"/>
    <path d="${pulse()}" fill="none" stroke="${MINT}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" opacity=".42" filter="url(#glow)"/>
    <path d="${pulse()}" fill="none" stroke="${MINT}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="420" cy="268" r="18" fill="${MINT}"/>
    <circle cx="420" cy="268" r="34" fill="none" stroke="${MINT}" stroke-width="5" opacity=".35"/>
  </svg>`;
}

function fullBleedSvg(scale = 1) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    ${defs}
    <rect width="512" height="512" fill="url(#g)"/>
    <rect x="18" y="18" width="476" height="476" rx="108" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="3"/>
    <g transform="translate(256 268) scale(${scale}) translate(-256 -268)">
      <path d="${pulse()}" fill="none" stroke="${MINT}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" opacity=".42" filter="url(#glow)"/>
      <path d="${pulse()}" fill="none" stroke="${MINT}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="420" cy="268" r="18" fill="${MINT}"/>
      <circle cx="420" cy="268" r="34" fill="none" stroke="${MINT}" stroke-width="5" opacity=".35"/>
    </g>
  </svg>`;
}

const any = Buffer.from(anySvg());
const maskable = Buffer.from(fullBleedSvg(0.74));
const apple = Buffer.from(fullBleedSvg(0.86));

await sharp(any).resize(96, 96).png().toFile(`${out}/icon-96.png`);
await sharp(any).resize(192, 192).png().toFile(`${out}/icon-192.png`);
await sharp(any).resize(512, 512).png().toFile(`${out}/icon-512.png`);
await sharp(any).resize(32, 32).png().toFile(`${out}/favicon-32.png`);
await sharp(maskable).resize(512, 512).png().toFile(`${out}/icon-maskable-512.png`);
await sharp(apple).resize(180, 180).png().toFile(`${out}/apple-touch-icon.png`);
await sharp(any).resize(180, 180).png().toFile(`${out}/apple-touch-icon-180.png`);
await sharp(any).resize(64, 64).png().toFile(`${out}/favicon-64.png`);
console.log('Pulse icons written to', out);
