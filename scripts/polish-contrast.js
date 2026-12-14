#!/usr/bin/env node
// Contrast polish: make every theme comfortable to read.
//
// Light themes: any token below 4.5:1 against the editor background is
// darkened (same hue/saturation) until it reaches 4.5:1.
// Dark themes: any token above 13:1 (harsh pure white) is dimmed until it
// drops to about 13:1; tokens below 4.5:1 are lifted.
//
// Hue and saturation are preserved, so the palette identity stays intact.
// Alpha (8-digit hex) is preserved. Run with `--dry` to preview only.

const fs = require("node:fs");
const path = require("node:path");
const { contrast } = require("./color-contrast");
const { parseColor, toHex, rgbToHsl, hslToRgb, withAlpha } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

const LIGHT_MIN = 4.5;
const DARK_MIN = 4.5;
const DARK_MAX = 13;

// Move lightness toward the target contrast, preserving hue and saturation.
function adjust(hex, background, type) {
  const { rgb, alpha } = parseColor(hex);
  const original = contrast(hex, background);
  const [h, s, l0] = rgbToHsl(rgb);

  const needsLift = original < (type === "light" ? LIGHT_MIN : DARK_MIN);
  const needsDim = type === "dark" && original > DARK_MAX;
  if (!needsLift && !needsDim) return null;

  const min = type === "light" ? LIGHT_MIN : DARK_MIN;
  const target = needsLift ? min + 0.05 : DARK_MAX - 0.1;
  const step = needsLift ? -1 : 1; // light themes darken; dark themes dim by lowering lightness
  // For light themes, lowering lightness increases contrast (text darkens).
  // For dark themes with too much contrast, lowering lightness reduces contrast.
  const direction = needsLift ? (type === "light" ? -1 : 1) : -1;
  void step;

  let best = null;
  for (let l = l0; l >= 0 && l <= 100; l += direction) {
    const candidate = withAlpha(toHex(hslToRgb(h, s, l)), alpha);
    const c = contrast(candidate, background);
    if (needsLift && c >= target) {
      best = candidate;
      break;
    }
    if (needsDim && c <= target) {
      best = candidate;
      break;
    }
    if (!best) best = candidate;
  }
  if (!best) return null;
  // Guard: never break the validator's 3:1 floor.
  if (contrast(best, background) < 3) return null;
  return { before: hex, after: best, from: original, to: contrast(best, background) };
}

const files = fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

let totalChanges = 0;
const report = [];

for (const file of files) {
  const full = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  const bg = data.colors["editor.background"];
  const type = data.type;

  // A shared map keeps identical source colors identical after the change.
  const cache = new Map();
  const changes = [];

  const processColor = (hex, where) => {
    if (!cache.has(hex)) cache.set(hex, adjust(hex, bg, type));
    const res = cache.get(hex);
    if (res) {
      changes.push({ where, ...res });
      return res.after;
    }
    return hex;
  };

  if (data.colors["editor.foreground"]) {
    data.colors["editor.foreground"] = processColor(
      data.colors["editor.foreground"],
      "editor.foreground",
    );
  }

  for (const rule of data.tokenColors || []) {
    const fg = rule.settings && rule.settings.foreground;
    if (fg) rule.settings.foreground = processColor(fg, "token");
  }

  for (const [scope, value] of Object.entries(data.semanticTokenColors || {})) {
    if (typeof value === "string") {
      data.semanticTokenColors[scope] = processColor(value, "semantic");
    } else if (value && value.foreground) {
      value.foreground = processColor(value.foreground, "semantic");
    }
  }

  if (changes.length) {
    totalChanges += changes.length;
    report.push({ file, name: data.name, type, changes });
    if (!dry) {
      fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n", "utf8");
    }
  }
}

console.log(`${dry ? "[dry run] " : ""}Themes touched: ${report.length}, colors changed: ${totalChanges}`);
for (const r of report) {
  const lifts = r.changes.filter((c) => c.to > c.from).length;
  const dims = r.changes.filter((c) => c.to < c.from).length;
  console.log(`  ${r.name.padEnd(20)} ${r.type.padEnd(5)} +${lifts} lifted, -${dims} dimmed`);
}
