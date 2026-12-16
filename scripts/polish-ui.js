#!/usr/bin/env node
// UI polish: make the workbench readable, not just the code.
//
// Every rule names a color key, the surfaces it is drawn on and the contrast
// it must reach. Only lightness is changed, so hue and saturation survive.
// Values shared by several rule keys are adjusted once, to the strictest
// requirement, so the workbench stays consistent.
//
// Run with `--dry` to preview only.

const fs = require("node:fs");
const path = require("node:path");
const { contrast } = require("./color-contrast");
const { fit, parseColor, toHex, rgbToHsl, hslToRgb, withAlpha } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

// Text and icons: WCAG AA for body text.
//
// list.highlightForeground is measured against the active selection only: no
// single color can reach 4.5:1 against both the saturated selection and the
// pale inactive one.
const TEXT_RULES = {
  "list.highlightForeground": ["list.activeSelectionBackground"],
  "textLink.foreground": ["editor.background"],
  "gitDecoration.modifiedResourceForeground": ["sideBar.background"],
  "gitDecoration.untrackedResourceForeground": ["sideBar.background"],
  "gitDecoration.deletedResourceForeground": ["sideBar.background"],
  "gitDecoration.conflictingResourceForeground": ["sideBar.background"],
  "input.placeholderForeground": ["input.background"],
  "breadcrumb.foreground": ["breadcrumb.background", "editor.background"],
  "breadcrumb.focusForeground": ["breadcrumb.background", "editor.background"],
  "panelTitle.activeForeground": ["panel.background"],
  "panelTitle.inactiveForeground": ["panel.background"],
  "sideBarSectionHeader.foreground": [
    "sideBarSectionHeader.background",
    "sideBar.background",
  ],
  "editorSuggestWidget.foreground": ["editorSuggestWidget.background"],
  "editorSuggestWidget.selectedForeground": [
    "editorSuggestWidget.selectedBackground",
  ],
  "editorHoverWidget.foreground": ["editorHoverWidget.background"],
  "editorWidget.foreground": ["editorWidget.background"],
  "peekViewEditor.foreground": ["peekViewEditor.background"],
  "peekViewResult.fileForeground": ["peekViewResult.background"],
  "menu.foreground": ["menu.background"],
  "quickInput.foreground": ["quickInput.background"],
  "list.hoverForeground": ["list.hoverBackground"],
  "list.inactiveSelectionForeground": ["list.inactiveSelectionBackground"],
  "list.activeSelectionForeground": ["list.activeSelectionBackground"],
  "tab.unfocusedActiveForeground": ["tab.activeBackground"],
  "statusBar.foreground": ["statusBar.background"],
  "statusBarItem.remoteForeground": ["statusBarItem.remoteBackground"],
};

// Secondary text that may stay quieter than body text.
const SOFT_RULES = {
  "editorLineNumber.foreground": [["editor.background", 3.5]],
  "editorLineNumber.activeForeground": [["editor.background", 4.5]],
  "gitDecoration.ignoredResourceForeground": [["sideBar.background", 3]],
  "activityBar.inactiveForeground": [["activityBar.background", 3]],
  "statusBarItem.remoteForeground": [["statusBarItem.remoteBackground", 3]],
};

// Borders, focus rings and selection highlights: non-text UI needs 3:1.
const SHAPE_RULES = {
  focusBorder: [
    "editor.background",
    "sideBar.background",
    "panel.background",
    "input.background",
    "activityBar.background",
  ],
  "tab.activeBorder": ["tab.activeBackground"],
  "tab.activeBorderTop": ["tab.activeBackground"],
  "activityBar.activeBorder": ["activityBar.background"],
  "panelTitle.activeBorder": ["panel.background"],
  "inputOption.activeBorder": ["input.background"],
};

const SHAPE_TARGET = 3;
const FIND_MATCH_TARGET = 2.2;
// A search hit inside a list must stand out, but not glow.
const LOUDNESS_CAP = { key: "list.highlightForeground", max: 12.5 };
// UI text and icons share the same 13:1 ceiling as syntax tokens.
const DIM_MAX = 13;

const files = fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

let totalChanges = 0;
const report = [];

for (const file of files) {
  const full = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  const colors = data.colors || {};
  const changes = [];

  const surfaces = (keys) => keys.map((k) => colors[k]).filter(Boolean);

  // Dim UI text that is brighter than the syntax ceiling, so no panel item
  // glares against the editor background.
  const dim = (value, background) => {
    const { rgb, alpha } = parseColor(value);
    const [h, s, l0] = rgbToHsl(rgb);
    for (let l = l0; l >= 0; l -= 0.5) {
      const candidate = withAlpha(toHex(hslToRgb(h, s, l)), alpha);
      if (contrast(candidate, background) <= DIM_MAX) return candidate;
    }
    return null;
  };

  // Each rule is fitted on its own surfaces: one color value can be shared by
  // keys whose backgrounds make a single shared fix impossible.
  const fitted = new Map();
  const fitRule = (key, backgrounds, target, limit, dimAgainst) => {
    const value = colors[key];
    if (!value) return;
    const surfacesFound = backgrounds.filter(Boolean);
    if (!surfacesFound.length) return;
    if (fitted.has(key)) return;
    const result =
      fit(value, surfacesFound, target, limit) ||
      // Readability wins over the cap when the two cannot both hold.
      (limit ? fit(value, surfacesFound, target, null) : null);
    let after = result ? result.after : null;
    if (!after && !limit && dimAgainst && contrast(value, dimAgainst) > DIM_MAX) {
      after = dim(value, dimAgainst);
    }
    fitted.set(key, after);
  };

  for (const [key, backgrounds] of Object.entries(TEXT_RULES)) {
    const cap = key === LOUDNESS_CAP.key;
    const limit =
      cap && data.type === "dark" && colors["editor.background"]
        ? { background: colors["editor.background"], max: LOUDNESS_CAP.max }
        : null;
    fitRule(key, surfaces(backgrounds), 4.5, limit, colors["editor.background"]);
  }
  for (const [key, pairs] of Object.entries(SOFT_RULES)) {
    if (!colors[key]) continue;
    for (const [background, target] of pairs) {
      fitRule(key, [colors[background]], target, null, colors["editor.background"]);
    }
  }
  for (const [key, backgrounds] of Object.entries(SHAPE_RULES)) {
    fitRule(key, surfaces(backgrounds), SHAPE_TARGET, null);
  }
  fitRule(
    "editor.findMatchBackground",
    [colors["editor.background"]],
    FIND_MATCH_TARGET,
    null,
  );

  const keys = [
    ...Object.keys(TEXT_RULES),
    ...Object.keys(SOFT_RULES),
    ...Object.keys(SHAPE_RULES),
    "editor.findMatchBackground",
  ];
  for (const key of keys) {
    const value = colors[key];
    const after = fitted.get(key);
    if (!value || !after || after === value) continue;
    changes.push({
      key,
      before: value,
      after,
      from: contrast(value, colors["editor.background"]),
      to: contrast(after, colors["editor.background"]),
    });
    colors[key] = after;
  }

  if (!changes.length) continue;
  totalChanges += changes.length;
  report.push({ file, name: data.name, changes });
  if (!dry) {
    fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

console.log(
  `${dry ? "[dry run] " : ""}Themes touched: ${report.length}, colors changed: ${totalChanges}`,
);
for (const entry of report) {
  console.log(`  ${entry.name} (${entry.changes.length})`);
  if (dry) {
    for (const change of entry.changes.slice(0, 6)) {
      console.log(
        `      ${change.key}: ${change.before} -> ${change.after} (${change.from.toFixed(2)} -> ${change.to.toFixed(2)} vs editor bg)`,
      );
    }
  }
}