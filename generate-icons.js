// Generate app icons as SVG-based PNGs
const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, 'public', 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

function generateSVG(size) {
  const padding = size * 0.15;
  const micSize = size * 0.35;
  const centerX = size / 2;
  const centerY = size / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6366f1"/>
      <stop offset="100%" style="stop-color:#8b5cf6"/>
    </linearGradient>
    <linearGradient id="mic" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#ffffff"/>
      <stop offset="100%" style="stop-color:#e0e0ff"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bg)"/>
  <!-- Microphone body -->
  <rect x="${centerX - micSize * 0.3}" y="${centerY - micSize * 0.65}" width="${micSize * 0.6}" height="${micSize * 1.0}" rx="${micSize * 0.3}" fill="url(#mic)"/>
  <!-- Microphone arc -->
  <path d="M ${centerX - micSize * 0.45} ${centerY + micSize * 0.1} A ${micSize * 0.45} ${micSize * 0.45} 0 0 0 ${centerX + micSize * 0.45} ${centerY + micSize * 0.1}" fill="none" stroke="white" stroke-width="${size * 0.035}" stroke-linecap="round"/>
  <!-- Microphone stand -->
  <line x1="${centerX}" y1="${centerY + micSize * 0.55}" x2="${centerX}" y2="${centerY + micSize * 0.8}" stroke="white" stroke-width="${size * 0.035}" stroke-linecap="round"/>
  <line x1="${centerX - micSize * 0.25}" y1="${centerY + micSize * 0.8}" x2="${centerX + micSize * 0.25}" y2="${centerY + micSize * 0.8}" stroke="white" stroke-width="${size * 0.035}" stroke-linecap="round"/>
  <!-- Sound waves -->
  <path d="M ${centerX + micSize * 0.65} ${centerY - micSize * 0.3} A ${micSize * 0.3} ${micSize * 0.5} 0 0 1 ${centerX + micSize * 0.65} ${centerY + micSize * 0.2}" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="${size * 0.025}" stroke-linecap="round"/>
  <path d="M ${centerX + micSize * 0.85} ${centerY - micSize * 0.45} A ${micSize * 0.45} ${micSize * 0.7} 0 0 1 ${centerX + micSize * 0.85} ${centerY + micSize * 0.35}" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="${size * 0.025}" stroke-linecap="round"/>
</svg>`;
}

// Generate SVG icons (can be used directly or converted to PNG)
sizes.forEach(size => {
  const svg = generateSVG(size);
  const svgPath = path.join(iconsDir, `icon-${size}.svg`);
  fs.writeFileSync(svgPath, svg);
  console.log(`Generated: icon-${size}.svg`);
});

// Also create a simple HTML file that can convert SVGs to PNGs in browser
const converterHTML = `<!DOCTYPE html>
<html><head><title>Icon Converter</title></head>
<body>
<h2>Converting icons to PNG...</h2>
<div id="output"></div>
<script>
const sizes = [${sizes.join(',')}];
async function convert() {
  for (const size of sizes) {
    const response = await fetch('/icons/icon-' + size + '.svg');
    const svgText = await response.text();
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, size, size);
      const link = document.createElement('a');
      link.download = 'icon-' + size + '.png';
      link.href = canvas.toDataURL('image/png');
      link.textContent = 'Download icon-' + size + '.png';
      link.click();
      document.getElementById('output').appendChild(link);
      document.getElementById('output').appendChild(document.createElement('br'));
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    await new Promise(r => setTimeout(r, 500));
  }
}
convert();
</script>
</body></html>`;

fs.writeFileSync(path.join(iconsDir, 'convert.html'), converterHTML);
console.log('\\nGenerated icon converter: public/icons/convert.html');
console.log('Done! SVG icons created. For PNG conversion, open /icons/convert.html in browser.');
