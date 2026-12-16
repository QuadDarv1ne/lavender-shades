#!/usr/bin/env node
// Add bracket pair colorization / guide keys derived from the terminal ANSI palette.
// Idempotent: only fills missing keys.
//
// Usage: node scripts/apply-bracket-colors.js [--dry]

const fs = require("node:fs");
const path = require("node:path");
const { withAlpha } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

const FOREGROUND_SOURCES = [
  "terminal.ansiBlue",
  "terminal.ansiMagenta",
  "terminal.ansiGreen",
  "terminal.ansiYellow",
  "terminal.ansiCyan",
  "terminal.ansiRed",
];

function pick(colors, ...keys) {
  for (const key of keys) {
    if (colors[key]) return colors[key];
  }
  return undefined;
}

function deriveBracketColors(colors) {
  const out = {};
  for (let i = 0; i < 6; i++) {
    const n = i + 1;
    const fgKey = `editorBracketHighlight.foreground${n}`;
    if (!colors[fgKey]) {
      out[fgKey] =
        pick(colors, FOREGROUND_SOURCES[i], "editorCursor.foreground") ||
        "#888888";
    }
  }

  if (!colors["editorBracketHighlight.unexpectedBracket.foreground"]) {
    out["editorBracketHighlight.unexpectedBracket.foreground"] = pick(
      colors,
      "editorError.foreground",
      "terminal.ansiBrightRed",
      "terminal.ansiRed",
    );
  }

  for (let i = 1; i <= 6; i++) {
    const fg =
      colors[`editorBracketHighlight.foreground${i}`] ||
      out[`editorBracketHighlight.foreground${i}`];
    if (!fg) continue;
    const bgKey = `editorBracketPairGuide.background${i}`;
    const activeKey = `editorBracketPairGuide.activeBackground${i}`;
    if (!colors[bgKey]) out[bgKey] = withAlpha(fg, "33");
    if (!colors[activeKey]) out[activeKey] = withAlpha(fg, "77");
  }

  return out;
}

let total = 0;
for (const file of fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))
  .sort()) {
  const filePath = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!data.colors) continue;

  const added = deriveBracketColors(data.colors);
  const keys = Object.keys(added);
  if (keys.length === 0) {
    console.log(`${file}: up to date`);
    continue;
  }
  Object.assign(data.colors, added);
  total += keys.length;
  console.log(`${file}: +${keys.length}`);
  if (!dry) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

console.log(
  dry
    ? `\nDry run: would add ${total} bracket color key(s).`
    : `\nAdded ${total} bracket color key(s).`,
);