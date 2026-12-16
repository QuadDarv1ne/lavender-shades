#!/usr/bin/env node
// Replace generic terminal cursor colors with each theme's own accent.
//
// Several dark themes reused #FFD477 for terminalCursor.background; this script
// swaps it for terminal.ansiYellow (or tab accent / editor cursor) and aligns
// terminalCursor.foreground with terminal.foreground.
//
// Usage: node scripts/harmonize-terminal-cursor.js [--dry]

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

const GENERIC_CURSOR = new Set(["#ffd477"]);

function norm(hex) {
  return typeof hex === "string" ? hex.trim().toLowerCase() : "";
}

function pickAccent(colors) {
  return (
    colors["terminal.ansiYellow"] ||
    colors["tab.activeBorder"] ||
    colors["editorWarning.foreground"] ||
    colors["editorCursor.foreground"] ||
    colors["activityBar.activeBorder"]
  );
}

let changed = 0;

for (const file of fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))
  .sort()) {
  const filePath = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const colors = data.colors;
  if (!colors) continue;

  const beforeBg = colors["terminalCursor.background"];
  const beforeFg = colors["terminalCursor.foreground"];
  let touched = false;

  if (GENERIC_CURSOR.has(norm(beforeBg))) {
    const accent = pickAccent(colors);
    if (accent) {
      colors["terminalCursor.background"] = accent;
      touched = true;
    }
  }

  if (colors["terminal.foreground"] && touched) {
    colors["terminalCursor.foreground"] = colors["terminal.foreground"];
    touched = true;
  }

  if (touched && (beforeBg !== colors["terminalCursor.background"] || beforeFg !== colors["terminalCursor.foreground"])) {
    changed++;
    console.log(
      `${file}: cursor ${beforeBg}/${beforeFg} -> ${colors["terminalCursor.background"]}/${colors["terminalCursor.foreground"]}`,
    );
    if (!dry) {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
    }
  }
}

console.log(
  dry
    ? `\nDry run: would update ${changed} theme(s).`
    : `\nUpdated terminal cursor in ${changed} theme(s).`,
);