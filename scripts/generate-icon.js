#!/usr/bin/env node
// Usage: node scripts/generate-icon.js [--force] — does not overwrite icon.png without --force.
// Extension icon 512×512 (SVG → PNG). Approximates the PowerShell eight-petal mark.
// Usage: node scripts/generate-icon.js

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const outPath = path.join(root, "icon.png");
const force = process.argv.includes("--force");
if (fs.existsSync(outPath) && !force) {
  console.error(
    `Refusing to overwrite ${outPath}. Use --force only if you intend to replace author artwork.`,
  );
  process.exit(1);
}

const petals = [
  [0, "#E6D8FF", "#8D68D7"],
  [45, "#D7D5FF", "#797DD0"],
  [90, "#C6E5FF", "#578FC5"],
  [135, "#BFEFE2", "#4BAA9F"],
  [180, "#DFF0C9", "#77A96F"],
  [225, "#FFD5E5", "#BD7197"],
  [270, "#F1D2F6", "#AA70BE"],
  [315, "#DCD0FF", "#8768CA"],
];

const petalSvg = petals
  .map(
    ([angle, center, edge]) =>
      `<g transform="rotate(${angle} 256 256)"><ellipse cx="256" cy="134" rx="36" ry="72" fill="url(#p-${angle})" stroke="rgba(248,239,255,0.37)" stroke-width="2"/><defs><radialGradient id="p-${angle}" cx="50%" cy="30%"><stop offset="0%" stop-color="${center}"/><stop offset="100%" stop-color="${edge}"/></radialGradient></defs></g>`,
  )
  .join("");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#110F27"/>
      <stop offset="100%" stop-color="#2D1C4C"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%">
      <stop offset="0%" stop-color="rgba(139,102,220,0.37)"/>
      <stop offset="100%" stop-color="rgba(112,82,196,0)"/>
    </radialGradient>
  </defs>
  <rect x="12" y="12" width="488" height="488" rx="104" fill="url(#bg)"/>
  <ellipse cx="256" cy="239" r="181" fill="url(#glow)"/>
  ${petalSvg}
  <text x="256" y="430" text-anchor="middle" fill="#E8DCFF" font-family="Segoe UI, sans-serif" font-size="42" font-weight="600">LS</text>
</svg>`;

sharp(Buffer.from(svg)).png().toFile(outPath).then(() => {
  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`Created ${outPath} (${kb} KB)`);
});