#!/usr/bin/env node
// Build high-contrast variants from flagship themes.
// Usage: node scripts/generate-hc-themes.js [--dry]

const fs = require("node:fs");
const path = require("node:path");
const { contrast } = require("./color-contrast");
const { fit } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

const VARIANTS = [
  {
    base: "midnight-lavender-color-theme.json",
    out: "midnight-lavender-hc-color-theme.json",
    label: "Midnight Lavender High Contrast",
    kind: "dark",
  },
  {
    base: "sapphire-night-color-theme.json",
    out: "sapphire-night-hc-color-theme.json",
    label: "Sapphire Night High Contrast",
    kind: "dark",
  },
  {
    base: "azure-dawn-color-theme.json",
    out: "azure-dawn-hc-color-theme.json",
    label: "Azure Dawn High Contrast",
    kind: "light",
  },
];

const UI_BOOST_SURFACES = {
  "editor.foreground": ["editor.background"],
  "sideBar.foreground": ["sideBar.background", "editor.background"],
  "activityBar.foreground": ["activityBar.background"],
  "statusBar.foreground": ["statusBar.background"],
  "titleBar.activeForeground": ["titleBar.activeBackground"],
  "tab.activeForeground": ["tab.activeBackground"],
  "list.activeSelectionForeground": ["list.activeSelectionBackground"],
  "input.foreground": ["input.background"],
};

function boostHcColors(colors, kind) {
  const bg = colors["editor.background"];
  if (!bg) return;
  const targetMin = kind === "dark" ? 7 : 7;
  if (kind === "dark") {
    colors["editor.background"] = "#000000";
    colors["sideBar.background"] = colors["sideBar.background"]
      ? "#000000"
      : undefined;
    colors["activityBar.background"] = colors["activityBar.background"]
      ? "#000000"
      : undefined;
  } else {
    colors["editor.background"] = "#FFFFFF";
    colors["sideBar.background"] = colors["sideBar.background"]
      ? "#FFFFFF"
      : undefined;
  }
  for (const [key, bgKeys] of Object.entries(UI_BOOST_SURFACES)) {
    if (!colors[key]) continue;
    const surfaces = bgKeys.map((k) => colors[k]).filter(Boolean);
    if (!surfaces.length) continue;
    const fixed = fit(colors[key], surfaces, targetMin);
    if (fixed) colors[key] = fixed.after;
  }
  const accent = colors["focusBorder"] || colors["button.background"];
  if (accent) colors["focusBorder"] = accent;
  colors["contrastBorder"] = kind === "dark" ? "#FFFFFF" : "#000000";
  if (kind === "dark") {
    colors["editor.selectionBackground"] = colors["editor.selectionBackground"]
      ? "#264f78"
      : undefined;
    colors["editor.selectionForeground"] = "#FFFFFF";
  } else {
    colors["editor.selectionBackground"] = "#0060C0";
    colors["editor.selectionForeground"] = "#FFFFFF";
    colors["editor.inactiveSelectionForeground"] = "#000000";
    colors["editor.foreground"] = "#000000";
    colors["foreground"] = "#000000";
    colors["list.highlightForeground"] = "#000000";
    colors["list.activeSelectionForeground"] = "#FFFFFF";
    colors["statusBar.foreground"] = "#FFFFFF";
    if (colors["editorSuggestWidget.selectedBackground"]) {
      colors["editorSuggestWidget.selectedForeground"] = "#FFFFFF";
    }
  }
}

for (const variant of VARIANTS) {
  const basePath = path.join(themeDir, variant.base);
  const data = JSON.parse(fs.readFileSync(basePath, "utf8"));
  data.name = variant.label;
  data.type = "hc";
  boostHcColors(data.colors, variant.kind);

  const outPath = path.join(themeDir, variant.out);
  console.log(`HC: ${variant.label}`);
  if (!dry) {
    fs.writeFileSync(outPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

if (!dry) {
  console.log(
    "\nNext: register in package.json & README, npm run previews <hc-slug>, npm run validate.",
    "\nTip: npm run generate:hc already runs polish:ui and polish:semantic-selection.",
  );
}