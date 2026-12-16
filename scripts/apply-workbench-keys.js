#!/usr/bin/env node
// Fill missing workbench color keys using each theme's existing palette.
// Usage: node scripts/apply-workbench-keys.js [--dry]

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

function pick(colors, ...keys) {
  for (const key of keys) {
    if (colors[key]) return colors[key];
  }
  return undefined;
}

const DERIVERS = {
  "titleBar.border": (c) => pick(c, "sideBar.border", "activityBar.border", "panel.border"),
  "breadcrumb.background": (c) =>
    pick(c, "breadcrumbPicker.background", "editor.background", "sideBar.background"),
  "menu.background": (c) =>
    pick(c, "dropdown.background", "quickInput.background", "sideBar.background"),
  "menu.foreground": (c) =>
    pick(c, "dropdown.foreground", "quickInput.foreground", "sideBar.foreground"),
  "editor.selectionHighlightBorder": (c) =>
    pick(c, "editor.selectionBackground", "focusBorder", "editor.findMatchBorder"),
  "list.errorForeground": (c) =>
    pick(c, "errorForeground", "editorError.foreground", "list.activeSelectionForeground"),
  "list.warningForeground": (c) =>
    pick(
      c,
      "editorWarning.foreground",
      "inputValidation.warningForeground",
      "list.activeSelectionForeground",
    ),
  "editor.selectionForeground": (c) =>
    pick(c, "editor.foreground", "list.activeSelectionForeground"),
};

function unionKeys() {
  const keys = new Set();
  for (const file of fs
    .readdirSync(themeDir)
    .filter((f) => f.endsWith("-color-theme.json"))) {
    const colors = JSON.parse(
      fs.readFileSync(path.join(themeDir, file), "utf8"),
    ).colors;
    if (colors) Object.keys(colors).forEach((k) => keys.add(k));
  }
  return keys;
}

const targetKeys = unionKeys();
let totalAdded = 0;
const touched = [];

for (const file of fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))
  .sort()) {
  const full = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  const colors = data.colors || (data.colors = {});
  const added = [];

  for (const key of targetKeys) {
    if (colors[key]) continue;
    const derive = DERIVERS[key];
    if (!derive) continue;
    const value = derive(colors);
    if (!value) continue;
    colors[key] = value;
    added.push(key);
  }

  if (added.length === 0) continue;
  totalAdded += added.length;
  touched.push({ file, name: data.name, added });
  if (!dry) {
    fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

console.log(
  `${dry ? "[dry] " : ""}Themes touched: ${touched.length}, keys added: ${totalAdded}`,
);
for (const row of touched.slice(0, 20)) {
  console.log(`  ${row.name}: ${row.added.join(", ")}`);
}
if (touched.length > 20) {
  console.log(`  … +${touched.length - 20} more`);
}