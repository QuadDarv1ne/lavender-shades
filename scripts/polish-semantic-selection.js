#!/usr/bin/env node
// Lift light-theme semantic token colors for readable selection highlights (≥4.5:1).
// Usage: node scripts/polish-semantic-selection.js [--dry]

const fs = require("node:fs");
const path = require("node:path");
const { contrast, compositeOver, parseHex } = require("./color-contrast");
const { parseColor, toHex, rgbToHsl, hslToRgb, withAlpha, fit } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");
const TARGET = 4.5;

const SEMANTIC_SELECTION_RE =
  /(method|function|variable|parameter|property|class|interface|enum|type)/;

function selectionSurface(colors) {
  const editorBg = colors["editor.background"];
  const sel = colors["editor.selectionBackground"];
  if (!editorBg || !sel) return null;
  try {
    return parseHex(sel).alpha === 1
      ? sel
      : compositeOver(sel, editorBg);
  } catch {
    return null;
  }
}

let total = 0;
for (const file of fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))) {
  const filePath = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const isLight =
    data.type === "light" ||
    (data.type === "hc" &&
      String(data.colors["editor.background"]).toLowerCase() === "#ffffff");
  if (!isLight) continue;

  const surface = selectionSurface(data.colors);
  if (!surface) continue;

  const editorBg = data.colors["editor.background"];
  const surfaces = editorBg ? [surface, editorBg] : [surface];

  const changes = [];
  for (const [scope, value] of Object.entries(data.semanticTokenColors || {})) {
    if (!SEMANTIC_SELECTION_RE.test(scope)) continue;
    const hex = typeof value === "string" ? value : value?.foreground;
    if (!hex) continue;

    const ratio = Math.min(...surfaces.map((bg) => contrast(hex, bg)));
    if (ratio >= TARGET) continue;

    const fixed = fit(hex, surfaces, TARGET);
    if (!fixed) continue;
    if (typeof value === "string") {
      data.semanticTokenColors[scope] = fixed.after;
    } else {
      value.foreground = fixed.after;
    }
    changes.push({ scope, ...fixed });
  }

  if (changes.length === 0) continue;
  total += changes.length;
  console.log(`${data.name}: ${changes.length} semantic selection fix(es)`);
  if (!dry) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

console.log(
  dry
    ? `\nDry run: would change ${total} semantic color(s).`
    : `\nUpdated ${total} semantic color(s). Run npm run validate.`,
);