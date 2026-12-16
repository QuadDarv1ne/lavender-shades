#!/usr/bin/env node
// README banner 1600×660 (placeholder SVG). Usage: node scripts/generate-banner.js [--force]
// Does not overwrite preview/lavender-shades-banner.png without --force (author artwork).

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const outPath = path.join(root, "preview", "lavender-shades-banner.png");
const force = process.argv.includes("--force");
if (fs.existsSync(outPath) && !force) {
  console.error(
    `Refusing to overwrite ${outPath}. Use --force only if you intend to replace author artwork.`,
  );
  process.exit(1);
}

const palette = [
  "#F7A8D7",
  "#D7A8FF",
  "#98A8FF",
  "#8EC5FF",
  "#89E2B0",
  "#F3E89A",
  "#FFB3A8",
  "#C7B8FF",
  "#9AD8FF",
  "#E8C4FF",
];

const swatches = palette
  .map(
    (c, i) =>
      `<rect x="${40 + i * 152}" y="548" width="132" height="72" rx="12" fill="${c}" stroke="rgba(255,255,255,0.15)"/>`,
  )
  .join("");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="660" viewBox="0 0 1600 660">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090A1B"/>
      <stop offset="38%" stop-color="#17102F"/>
      <stop offset="72%" stop-color="#281447"/>
      <stop offset="100%" stop-color="#10152C"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="520" fill="url(#sky)"/>
  <ellipse cx="480" cy="260" rx="300" ry="195" fill="rgba(183,26,208,0.37)"/>
  <ellipse cx="900" cy="220" rx="325" ry="220" fill="rgba(107,18,194,0.41)"/>
  <ellipse cx="1180" cy="280" rx="310" ry="200" fill="rgba(59,75,228,0.32)"/>
  <text x="800" y="280" text-anchor="middle" fill="#F3E9FF" font-family="Segoe UI, sans-serif" font-size="72" font-weight="700">Lavender Shades</text>
  <text x="800" y="340" text-anchor="middle" fill="#C9B8E8" font-family="Segoe UI, sans-serif" font-size="28">Twenty-five color themes for VS Code</text>
  <rect y="520" width="1600" height="140" fill="#0E0B1A"/>
  ${swatches}
</svg>`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
sharp(Buffer.from(svg))
  .png()
  .toFile(outPath)
  .then(() => {
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`Created ${outPath} (${kb} KB)`);
  });