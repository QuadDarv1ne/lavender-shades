// Shared helpers for preview generation (Node SVG and PowerShell parity).

const { compositeOver } = require("./color-contrast");

function expandShortHex(hex) {
  let value = hex.slice(1);
  if (value.length === 3 || value.length === 4) {
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return value;
}

/** Returns opaque #RRGGBB suitable for SVG fills. */
function solidHex(hex, canvas) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) {
    return canvas || "#202032";
  }
  const value = expandShortHex(hex);
  if (value.length === 8) {
    return compositeOver(`#${value}`, canvas || "#000000");
  }
  return `#${value.slice(0, 6)}`;
}

function pick(colors, key, fallbackKey, canvas) {
  const raw = colors[key] || (fallbackKey && colors[fallbackKey]);
  return solidHex(raw || canvas, canvas);
}

function getTokenColor(data, pattern, fallback) {
  const re = new RegExp(pattern, "i");
  for (const rule of data.tokenColors || []) {
    const scopes = Array.isArray(rule.scope)
      ? rule.scope.join(" ")
      : String(rule.scope || "");
    const search = `${rule.name || ""} ${scopes}`;
    if (re.test(search) && rule.settings?.foreground) {
      return rule.settings.foreground;
    }
  }
  return fallback;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = { solidHex, pick, getTokenColor, escapeXml };