const sharp = require('sharp');
const path = require('path');

const svgPath = path.join(__dirname, 'src/assets/logo-yacine.svg');
const publicDir = path.join(__dirname, 'public');

const sizes = [16, 32, 192, 512];

async function generate() {
  for (const size of sizes) {
    await sharp(svgPath)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toFile(path.join(publicDir, `favicon-${size}x${size}.png`));
    console.log(`Generated favicon-${size}x${size}.png`);
  }
  
  // Apple touch icon
  await sharp(svgPath)
    .resize(180, 180, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .toFile(path.join(publicDir, `apple-touch-icon.png`));
  console.log(`Generated apple-touch-icon.png`);

  // Default favicon.ico (can just copy 32x32 for simplicity or let sharp make png named .ico which works in modern browsers, but we already have .svg in index.html)
}

generate().catch(console.error);
