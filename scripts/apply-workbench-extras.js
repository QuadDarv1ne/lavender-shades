#!/usr/bin/env node
// Add modern workbench color keys (chat, inline chat, ghost text) when missing.
// Values are derived from each theme's existing palette — idempotent on re-run.
//
// Usage: node scripts/apply-workbench-extras.js [--dry]

const fs = require("node:fs");
const path = require("node:path");
const { withAlpha } = require("./hsl");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const dry = process.argv.includes("--dry");

function pick(colors, key, fallbackKey) {
  if (colors[key]) return colors[key];
  if (fallbackKey && colors[fallbackKey]) return colors[fallbackKey];
  return undefined;
}

function deriveExtras(colors) {
  const slashBg =
    pick(colors, "button.secondaryBackground") ||
    withAlpha(pick(colors, "badge.background", "button.background") || "#888888", "66");
  const slashFg =
    pick(colors, "badge.foreground") ||
    pick(colors, "button.foreground", "editor.foreground") ||
    "#ffffff";

  const extras = {
    "chat.requestBackground": pick(colors, "editorWidget.background", "sideBar.background"),
    "chat.requestBorder": pick(colors, "editorWidget.border", "sideBar.border"),
    "chat.slashCommandBackground": slashBg,
    "chat.slashCommandForeground": slashFg,
    "chat.avatarBackground": pick(
      colors,
      "activityBarBadge.background",
      "badge.background",
    ),
    "chat.avatarForeground": pick(
      colors,
      "activityBarBadge.foreground",
      "badge.foreground",
    ),
    "chat.editedFileForeground": pick(
      colors,
      "editorWarning.foreground",
      "descriptionForeground",
    ),
    "chat.linesAddedForeground": pick(
      colors,
      "editorGutter.addedBackground",
      "gitDecoration.untrackedResourceForeground",
    ),
    "chat.linesRemovedForeground": pick(
      colors,
      "editorGutter.deletedBackground",
      "gitDecoration.deletedResourceForeground",
    ),
    "chat.requestCodeBorder": pick(colors, "editorWidget.border", "sideBar.border"),
    "chat.requestBubbleBackground": pick(colors, "input.background", "editorWidget.background"),
    "chat.requestBubbleHoverBackground": pick(
      colors,
      "list.hoverBackground",
      "editor.selectionBackground",
    ),
    "chat.checkpointSeparator": pick(colors, "sideBar.border", "editorGroup.border"),
    "inlineChat.background": pick(colors, "editorWidget.background", "editor.background"),
    "inlineChat.foreground": pick(
      colors,
      "editorWidget.foreground",
      "editor.foreground",
    ),
    "inlineChat.border": pick(colors, "editorWidget.border", "sideBar.border"),
    "inlineChat.shadow": pick(colors, "widget.shadow") || "#00000029",
    "inlineChatInput.border": pick(
      colors,
      "input.border",
      "editorWidget.border",
    ),
    "inlineChatInput.focusBorder": pick(colors, "focusBorder", "button.background"),
    "inlineChatInput.placeholderForeground": pick(
      colors,
      "input.placeholderForeground",
      "descriptionForeground",
    ),
    "inlineChatInput.background": pick(colors, "input.background", "editorWidget.background"),
    "inlineChatDiff.inserted": pick(
      colors,
      "diffEditor.insertedTextBackground",
      "editorGutter.addedBackground",
    ),
    "inlineChatDiff.removed": pick(
      colors,
      "diffEditor.removedTextBackground",
      "editorGutter.deletedBackground",
    ),
    "editorGhostText.foreground": pick(
      colors,
      "editorGhostText.foreground",
    ) ||
      withAlpha(
        pick(colors, "descriptionForeground", "editorLineNumber.foreground") ||
          "#888888",
        "99",
      ),
    "editorGhostText.background": pick(colors, "editorGhostText.background") || "#00000000",
    "editorGhostText.border": pick(colors, "editorGhostText.border") || "#00000000",
  };

  const out = {};
  for (const [key, value] of Object.entries(extras)) {
    if (value && !(key in colors)) {
      out[key] = value;
    }
  }
  return out;
}

let totalAdded = 0;
const files = fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))
  .sort();

for (const file of files) {
  const filePath = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!data.colors || typeof data.colors !== "object") continue;

  const added = deriveExtras(data.colors);
  const keys = Object.keys(added);
  if (keys.length === 0) {
    console.log(`${file}: up to date`);
    continue;
  }

  Object.assign(data.colors, added);
  totalAdded += keys.length;
  console.log(`${file}: +${keys.length} (${keys.join(", ")})`);

  if (!dry) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

console.log(
  dry
    ? `\nDry run: would add ${totalAdded} color key(s) across ${files.length} theme(s).`
    : `\nAdded ${totalAdded} color key(s). Run npm run validate.`,
);