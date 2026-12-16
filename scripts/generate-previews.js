#!/usr/bin/env node
// Cross-platform theme preview PNGs (1600×900) via SVG + sharp.
// Usage: node scripts/generate-previews.js [--dry] [--force] [theme-slug...]
// Skips existing preview/*.png unless --force (author mockups) or an explicit slug is new.

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { pick, getTokenColor, escapeXml, solidHex } = require("./preview-colors");

const root = path.resolve(__dirname, "..");
const previewDir = path.join(root, "preview");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");
const force = process.argv.includes("--force");
const only = process.argv
  .slice(2)
  .filter((a) => !a.startsWith("--"));

const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);

function buildSvg(data) {
  const c = data.colors || {};
  const editorBg = pick(c, "editor.background", null, "#202032");
  const editorFg = pick(c, "editor.foreground", null, editorBg);
  const sideBg = pick(c, "sideBar.background", "editor.background", editorBg);
  const activityBg = pick(c, "activityBar.background", "sideBar.background", sideBg);
  const titleBg = pick(c, "titleBar.activeBackground", "sideBar.background", sideBg);
  const titleFg = pick(c, "titleBar.activeForeground", "editor.foreground", editorFg);
  const sideFg = pick(c, "sideBar.foreground", "editor.foreground", editorFg);
  const sideTitleFg = pick(c, "sideBarTitle.foreground", "sideBar.foreground", sideFg);
  const tabsBg = pick(c, "editorGroupHeader.tabsBackground", "sideBar.background", sideBg);
  const tabBg = pick(c, "tab.activeBackground", "editor.background", editorBg);
  const tabFg = pick(c, "tab.activeForeground", "editor.foreground", editorFg);
  const tabInactiveFg = pick(c, "tab.inactiveForeground", "sideBar.foreground", sideFg);
  const accent = pick(c, "editorCursor.foreground", "button.background", editorFg);
  const selectionBg = pick(c, "list.activeSelectionBackground", null, sideBg);
  const selectionFg = pick(c, "list.activeSelectionForeground", "editor.foreground", editorFg);
  const lineHl = pick(c, "editor.lineHighlightBackground", null, editorBg);
  const statusBg = pick(c, "statusBar.background", "titleBar.activeBackground", titleBg);
  const statusFg = pick(c, "statusBar.foreground", "editor.foreground", editorFg);
  const border = pick(c, "sideBar.border", null, sideBg);
  const lineNumFg = pick(c, "editorLineNumber.foreground", null, editorBg);

  const palette = {
    keyword: solidHex(getTokenColor(data, "keyword|storage", editorFg), editorBg),
    string: solidHex(getTokenColor(data, "string", editorFg), editorBg),
    type: solidHex(getTokenColor(data, "entity|class|type", editorFg), editorBg),
    function: solidHex(getTokenColor(data, "function|method", editorFg), editorBg),
    comment: solidHex(getTokenColor(data, "comment", editorFg), editorBg),
  };

  const name = escapeXml(data.name || "Theme");
  const bgHex = c["editor.background"] || "#202032";
  const accentHex = c["button.background"] || accent;

  const codeLines = [
    { text: 'import { mix } from "./color";', color: palette.keyword },
    { text: "", color: editorFg },
    { text: "type Palette = {", color: palette.type },
    { text: "  name: string;", color: editorFg },
    { text: `  name: "${data.name}",`, color: palette.string },
    { text: `  background: "${bgHex}",`, color: palette.string },
    { text: `  accent: "${accentHex}",`, color: palette.string },
    { text: "};", color: editorFg },
    { text: "export function soften(hex: string) {", color: palette.function },
    { text: "  return mix(hex, palette.background, 0.08);", color: editorFg },
    { text: "}", color: editorFg },
    { text: "// Calm colors. Clear code.", color: palette.comment },
  ];

  let codeSvg = "";
  const startY = 145;
  const lineHeight = 28;
  codeLines.forEach((line, i) => {
    const y = startY + i * lineHeight;
    if (i === 9) {
      codeSvg += `<rect x="320" y="${y - 4}" width="1280" height="30" fill="${lineHl}"/>`;
    }
    codeSvg += `<text x="344" y="${y + 18}" fill="${lineNumFg}" font-family="Consolas, monospace" font-size="14">${i + 1}</text>`;
    if (line.text) {
      codeSvg += `<text x="400" y="${y + 18}" fill="${line.color}" font-family="Consolas, monospace" font-size="18">${escapeXml(line.text)}</text>`;
    }
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="${editorBg}"/>
  <rect x="0" y="0" width="1600" height="42" fill="${titleBg}"/>
  <rect x="0" y="42" width="1600" height="42" fill="${tabsBg}"/>
  <rect x="0" y="84" width="54" height="784" fill="${activityBg}"/>
  <rect x="54" y="84" width="266" height="784" fill="${sideBg}"/>
  <rect x="320" y="84" width="1280" height="784" fill="${editorBg}"/>
  <rect x="320" y="84" width="1280" height="36" fill="${tabBg}"/>
  <rect x="320" y="84" width="215" height="3" fill="${accent}"/>
  <line x1="320" y1="84" x2="320" y2="868" stroke="${border}" stroke-width="1"/>
  <line x1="54" y1="84" x2="54" y2="868" stroke="${border}" stroke-width="1"/>
  <line x1="0" y1="42" x2="1600" y2="42" stroke="${border}" stroke-width="1"/>
  <line x1="320" y1="120" x2="1600" y2="120" stroke="${border}" stroke-width="1"/>
  <circle cx="21" cy="21" r="6" fill="#E89A9A"/>
  <circle cx="42" cy="21" r="6" fill="#E8C77A"/>
  <circle cx="63" cy="21" r="6" fill="#8BC9A0"/>
  <text x="73" y="28" fill="${titleFg}" font-family="Segoe UI, sans-serif" font-size="14">Lavender Shades</text>
  <text x="670" y="28" fill="${titleFg}" font-family="Segoe UI, sans-serif" font-size="14">${name} — theme.ts</text>
  <text x="350" y="66" fill="${tabFg}" font-family="Segoe UI, sans-serif" font-size="15">theme.ts</text>
  <text x="575" y="66" fill="${tabInactiveFg}" font-family="Segoe UI, sans-serif" font-size="15">palette.ts</text>
  <text x="76" y="112" fill="${sideTitleFg}" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold">EXPLORER</text>
  <rect x="54" y="210" width="266" height="30" fill="${selectionBg}"/>
  <text x="113" y="232" fill="${selectionFg}" font-family="Segoe UI, sans-serif" font-size="15">theme.ts</text>
  <text x="113" y="267" fill="${sideFg}" font-family="Segoe UI, sans-serif" font-size="15">palette.ts</text>
  <text x="352" y="108" fill="${sideFg}" font-family="Segoe UI, sans-serif" font-size="12">src › theme.ts</text>
  <text x="17" y="112" fill="${pick(c, "activityBar.foreground", null, activityBg)}" font-family="Segoe UI, sans-serif" font-size="20">⧉</text>
  ${codeSvg}
  <line x1="1518" y1="130" x2="1518" y2="805" stroke="${border}" stroke-width="1"/>
  <rect x="0" y="868" width="1600" height="32" fill="${statusBg}"/>
  <text x="18" y="888" fill="${statusFg}" font-family="Segoe UI, sans-serif" font-size="12">branch: main</text>
  <text x="1195" y="888" fill="${statusFg}" font-family="Segoe UI, sans-serif" font-size="12">${escapeXml(String(data.type || "dark").toUpperCase())} | UTF-8 | TypeScript</text>
</svg>`;
}

async function main() {
  if (!fs.existsSync(previewDir)) {
    fs.mkdirSync(previewDir, { recursive: true });
  }

  const entries = manifest.contributes.themes.filter((theme) => {
    if (only.length === 0) return true;
    const slug = path
      .basename(theme.path)
      .replace(/-color-theme\.json$/, "");
    return only.includes(slug);
  });

  for (const entry of entries) {
    const fileName = path.basename(entry.path);
    const themePath = path.join(themeDir, fileName);
    const data = JSON.parse(fs.readFileSync(themePath, "utf8"));
    const outName = fileName.replace(/-color-theme\.json$/, ".png");
    const outPath = path.join(previewDir, outName);
    const svg = buildSvg(data);

    if (dry) {
      console.log(`Dry run: would write ${outPath}`);
      continue;
    }

    if (fs.existsSync(outPath) && !force) {
      console.log(
        `Skip ${outName} (exists; npm run previews:node -- --force <slug> to replace)`,
      );
      continue;
    }

    await sharp(Buffer.from(svg)).png().toFile(outPath);
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`Created ${outPath} (${kb} KB)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});