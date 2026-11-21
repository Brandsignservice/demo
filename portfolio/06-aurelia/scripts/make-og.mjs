// Builds public/og.jpg (1200 × 630), the image shown when the site is shared.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#072737" stop-opacity="0.35"/>
      <stop offset="0.45" stop-color="#072737" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#072737" stop-opacity="0.8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(72 64) scale(1.5)" fill="none" stroke="#fcf8f1" stroke-width="1.7" stroke-linecap="round">
    <path d="M8 22a12 12 0 0 1 24 0z" fill="#e9713b" stroke="none"/>
    <path d="M3 27.500c3.400-2.600 6.800-2.600 10.200 0s6.800 2.600 10.200 0 6.800-2.600 10.200 0c1.200.900 2.300 1.500 3.400 1.800"/>
    <path d="M8 33.500c2.700-2 5.300-2 8 0s5.300 2 8 0 5.300-2 8 0" opacity=".55"/>
  </g>
  <text x="150" y="108" fill="#fcf8f1" font-family="Georgia, 'Times New Roman', serif" font-size="30" letter-spacing="10">AURELIA</text>
  <text x="72" y="470" fill="#fcf8f1" font-family="Georgia, 'Times New Roman', serif" font-size="104" letter-spacing="-2">FIND YOUR</text>
  <text x="72" y="568" fill="#f6b98c" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="104" letter-spacing="-2">SOMEWHERE.</text>
  <text x="1128" y="568" text-anchor="end" fill="#fcf8f1" fill-opacity="0.85" font-family="Helvetica, Arial, sans-serif" font-size="20" letter-spacing="4">THE WORLD IS YOURS</text>
</svg>`);

await sharp(path.join(root, 'art', 'raw', 'I6BBH67-_gE.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: overlay }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(path.join(root, 'public', 'og.jpg'));
console.log('public/og.jpg written');
