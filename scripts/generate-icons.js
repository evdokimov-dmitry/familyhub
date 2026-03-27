const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const SIZES = [72, 96, 128, 144, 152, 180, 192, 384, 512];
const OUTPUT_DIR = path.join(__dirname, '../public/icons');
const PUBLIC_DIR = path.join(__dirname, '../public');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawHouseIcon(canvas, size) {
  const ctx = canvas.getContext('2d');

  // Background: rounded rect iOS dark style
  const radius = size * 0.2; // ~20% corner radius (iOS style)
  ctx.fillStyle = '#1C1C1E';
  drawRoundedRect(ctx, 0, 0, size, size, radius);
  ctx.fill();

  // Subtle gradient overlay for depth
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, 'rgba(255,255,255,0.07)');
  grad.addColorStop(1, 'rgba(0,0,0,0.15)');
  drawRoundedRect(ctx, 0, 0, size, size, radius);
  ctx.fillStyle = grad;
  ctx.fill();

  // --- House drawing ---
  // Scale everything relative to size
  const cx = size / 2;        // center x
  const cy = size / 2;        // center y

  // House proportions
  const houseW  = size * 0.56;  // total house width
  const wallH   = size * 0.28;  // wall height
  const roofH   = size * 0.26;  // roof peak height above wall top
  const doorW   = size * 0.14;
  const doorH   = size * 0.18;
  const winSize = size * 0.09;

  // Vertical positioning: center the whole house
  const totalH  = roofH + wallH;
  const topY    = cy - totalH / 2 - size * 0.02; // slight upward nudge
  const wallTop = topY + roofH;
  const wallBot = wallTop + wallH;
  const wallL   = cx - houseW / 2;
  const wallR   = cx + houseW / 2;

  ctx.fillStyle   = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineJoin    = 'round';
  ctx.lineCap     = 'round';

  // ----- Roof (triangle) -----
  const roofOverhang = size * 0.04;
  ctx.beginPath();
  ctx.moveTo(cx, topY);                             // peak
  ctx.lineTo(wallR + roofOverhang, wallTop);         // right eave
  ctx.lineTo(wallL - roofOverhang, wallTop);         // left eave
  ctx.closePath();
  ctx.fill();

  // ----- Walls (rectangle) -----
  ctx.fillRect(wallL, wallTop, houseW, wallH);

  // ----- Door (cut out in dark color) -----
  const doorX = cx - doorW / 2;
  const doorY = wallBot - doorH;
  const doorRadius = doorW * 0.25;

  // Rounded top door arch
  ctx.fillStyle = '#1C1C1E';
  ctx.beginPath();
  ctx.moveTo(doorX + doorRadius, doorY);
  ctx.lineTo(doorX + doorW - doorRadius, doorY);
  ctx.quadraticCurveTo(doorX + doorW, doorY, doorX + doorW, doorY + doorRadius);
  ctx.lineTo(doorX + doorW, wallBot);
  ctx.lineTo(doorX, wallBot);
  ctx.lineTo(doorX, doorY + doorRadius);
  ctx.quadraticCurveTo(doorX, doorY, doorX + doorRadius, doorY);
  ctx.closePath();
  ctx.fill();

  // ----- Windows (two, cut out) -----
  const winY = wallTop + wallH * 0.18;
  const winMargin = houseW * 0.18;
  const winRadius = winSize * 0.2;

  const windows = [
    wallL + winMargin,
    wallR - winMargin - winSize,
  ];

  windows.forEach(wx => {
    ctx.fillStyle = '#1C1C1E';
    drawRoundedRect(ctx, wx, winY, winSize, winSize, winRadius);
    ctx.fill();

    // window cross-bars
    ctx.strokeStyle = '#1C1C1E';
    ctx.lineWidth = Math.max(1, size * 0.008);
    // horizontal bar
    ctx.beginPath();
    ctx.moveTo(wx, winY + winSize / 2);
    ctx.lineTo(wx + winSize, winY + winSize / 2);
    ctx.stroke();
    // vertical bar
    ctx.beginPath();
    ctx.moveTo(wx + winSize / 2, winY);
    ctx.lineTo(wx + winSize / 2, winY + winSize);
    ctx.stroke();
  });

  // ----- Chimney -----
  const chimneyW = size * 0.07;
  const chimneyH = size * 0.14;
  const chimneyX = wallL + houseW * 0.68;
  const chimneyY = topY - chimneyH * 0.45;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(chimneyX, chimneyY, chimneyW, chimneyH);
}

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  drawHouseIcon(canvas, size);
  return canvas.toBuffer('image/png');
}

console.log('Generating FamilyHub PWA icons...\n');

// Generate all sizes to /public/icons/
SIZES.forEach(size => {
  const buffer = generateIcon(size);
  const filePath = path.join(OUTPUT_DIR, `icon-${size}x${size}.png`);
  fs.writeFileSync(filePath, buffer);
  console.log(`  Created: public/icons/icon-${size}x${size}.png`);
});

// apple-touch-icon (180px) to /public/
const apple = generateIcon(180);
fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), apple);
console.log('\n  Created: public/apple-touch-icon.png');

// favicon (32px) to /public/ — browsers use this as favicon.ico fallback
const faviconBuffer = generateIcon(32);
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.png'), faviconBuffer);
console.log('  Created: public/favicon.png  (use as favicon.ico equivalent)');

// Also write a 16px for traditional favicon
const favicon16 = generateIcon(16);
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-16x16.png'), favicon16);
console.log('  Created: public/favicon-16x16.png');

const favicon32 = generateIcon(32);
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-32x32.png'), favicon32);
console.log('  Created: public/favicon-32x32.png');

console.log('\nAll icons generated successfully!');
console.log(`\nOutput directories:`);
console.log(`  ${OUTPUT_DIR}`);
console.log(`  ${PUBLIC_DIR}`);
