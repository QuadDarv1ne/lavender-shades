// HSL helpers shared by the contrast polish scripts.
//
// Only lightness is ever modified, so hue and saturation keep each palette's
// identity intact.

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
      .map((v) => Math.max(0, Math.min(255, Math.round(v))))
      .map((v) => v.toString(16).padStart(2, "0"))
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
  h = (((h % 360) + 360) % 360) / 360;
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
  if (!alpha) return hex;
  if (!hex || hex[0] !== "#") return hex;
  const len = hex.length;
  if (len === 5) return hex.slice(0, 4) + alpha[0];
  if (len === 9) return hex.slice(0, 7) + alpha;
  if (len === 7) return hex + alpha;
  if (len === 4) {
    return (
      "#" +
      hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] + alpha
    );
  }
  return hex + alpha;
}

// Smallest lightness change that makes `hex` reach `target` against every
// background in `backgrounds`. `limit` optionally rejects candidates that get
// too loud: `{ background, max }` caps the contrast against that surface.
// Returns null when the target is unreachable.
function fit(hex, backgrounds, target, limit) {
  const { contrast } = require("./color-contrast");
  const { rgb, alpha } = parseColor(hex);
  const [h, s, l0] = rgbToHsl(rgb);
  const meets = (candidate) =>
    backgrounds.every((bg) => contrast(candidate, bg) >= target) &&
    (!limit || contrast(candidate, limit.background) <= limit.max);

  if (meets(hex)) return null;

  for (let delta = 0.5; delta <= 100; delta += 0.5) {
    for (const l of [l0 - delta, l0 + delta]) {
      if (l < 0 || l > 100) continue;
      const candidate = withAlpha(toHex(hslToRgb(h, s, l)), alpha);
      if (meets(candidate)) {
        return { before: hex, after: candidate, to: target };
      }
    }
  }
  return null;
}

module.exports = { parseColor, toHex, rgbToHsl, hslToRgb, withAlpha, fit };