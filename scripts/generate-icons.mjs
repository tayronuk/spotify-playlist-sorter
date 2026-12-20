/**
 * Generates all PWA icon sizes from a base SVG.
 * Run: node scripts/generate-icons.mjs
 */
import sharp from "sharp";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

// Spotify-green icon SVG
const svgIcon = (size) => `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#1DB954"/>
  <text 
    x="50%" 
    y="55%" 
    dominant-baseline="middle" 
    text-anchor="middle" 
    font-family="system-ui, sans-serif" 
    font-size="${size * 0.5}" 
    fill="black"
    font-weight="bold"
  >♪</text>
</svg>
`;

const publicDir = resolve(__dirname, "../public/icons");

for (const size of SIZES) {
  const svg = Buffer.from(svgIcon(size));
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(resolve(publicDir, `icon-${size}x${size}.png`));
  console.log(`✓ Generated icon-${size}x${size}.png`);
}

console.log("All icons generated!");
