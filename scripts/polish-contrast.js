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

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

const LIGHT_MIN = 4.5;
const DARK_MIN = 4.5;
const DARK_MAX = 13;

function parseColor(hex) {
  let value = hex.slice(1);
  if (value.length === 3 || value.length === 4) {
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const alpha = value.length === 8 ? value.slice(6, 8) : "";
  return {
    rgb: [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)),
    alpha,
  };
}

function toHex(rgb) {
  return (
    "#" +
    rgb
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  s /= 100;
  l /= 100;
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3) * 255,
    hue2rgb(p, q, h) * 255,
    hue2rgb(p, q, h - 1 / 3) * 255,
  ];
}

function withAlpha(hex, alpha) {
  return alpha ? hex + alpha : hex;
}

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
