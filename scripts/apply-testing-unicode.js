#!/usr/bin/env node
// Add testing explorer and unicode-highlight colors when missing.
// Usage: node scripts/apply-testing-unicode.js [--dry]

const fs = require("node:fs");
const path = require("node:path");
const { withAlpha } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

function pick(colors, ...keys) {
  for (const key of keys) {
    if (colors[key]) return colors[key];
  }
  return undefined;
}

function derive(colors) {
  const warning = pick(
    colors,
    "editorWarning.foreground",
    "terminal.ansiYellow",
    "tab.activeBorder",
  );
  const added = pick(
    colors,
    "editorGutter.addedBackground",
    "terminal.ansiGreen",
    "gitDecoration.untrackedResourceForeground",
  );
  const removed = pick(
    colors,
    "editorError.foreground",
    "gitDecoration.deletedResourceForeground",
    "terminal.ansiRed",
  );

  const candidates = {
    "editorUnicodeHighlight.background": warning
      ? withAlpha(warning, "40")
      : undefined,
    "editorUnicodeHighlight.border": warning,
    "testing.iconPassed": added,
    "testing.iconFailed": removed,
    "testing.iconErrored": removed,
    "testing.iconSkipped": pick(
      colors,
      "gitDecoration.ignoredResourceForeground",
      "editorLineNumber.foreground",
    ),
    "testing.iconQueued": pick(colors, "terminal.ansiYellow", "descriptionForeground"),
    "testing.iconUnset": pick(colors, "editorLineNumber.foreground", "descriptionForeground"),
    "testing.runAction": pick(
      colors,
      "debugIcon.startForeground",
      "button.background",
      "editorCursor.foreground",
    ),
    "testing.peekBorder": pick(colors, "peekView.border", "focusBorder"),
    "testing.peekHeaderBackground": pick(
      colors,
      "peekViewTitle.background",
      "editorWidget.background",
    ),
    "testing.messagePeekBorder": pick(colors, "peekView.border", "focusBorder"),
    "testing.messagePeekHeaderBackground": pick(
      colors,
      "peekViewTitle.background",
      "editorWidget.background",
    ),
    "testing.message.info.decorationForeground": pick(
      colors,
      "descriptionForeground",
      "editor.foreground",
    ),
    "testing.message.error.decorationForeground": removed,
    "testing.coveredBackground": added ? withAlpha(added, "33") : undefined,
    "testing.coveredGutterBackground": added,
    "testing.uncoveredBackground": removed ? withAlpha(removed, "33") : undefined,
  };

  const out = {};
  for (const [key, value] of Object.entries(candidates)) {
    if (value && !(key in colors)) out[key] = value;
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
  const added = derive(data.colors);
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
    ? `\nDry run: would add ${total} key(s).`
    : `\nAdded ${total} testing/unicode key(s).`,
);