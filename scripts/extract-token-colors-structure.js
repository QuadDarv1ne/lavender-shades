#!/usr/bin/env node
// Write themes/_shared/token-colors.structure.json from a reference theme.
// Usage: node scripts/extract-token-colors-structure.js [themes/midnight-lavender-color-theme.json]

const fs = require("node:fs");
const path = require("node:path");
const { structureEntry, STRUCTURE_PATH } = require("./lib/token-colors-structure");

const root = path.resolve(__dirname, "..");
const refRel =
  process.argv[2] || "themes/midnight-lavender-color-theme.json";
const refPath = path.resolve(root, refRel);
const data = JSON.parse(fs.readFileSync(refPath, "utf8"));

if (!Array.isArray(data.tokenColors)) {
  console.error("Reference theme has no tokenColors array.");
  process.exit(1);
}

const payload = {
  $comment:
    "Canonical tokenColors scope order and non-color settings. Regenerate with npm run extract:token-structure.",
  source: refRel,
  version: 1,
  entries: data.tokenColors.map(structureEntry),
};

fs.mkdirSync(path.dirname(STRUCTURE_PATH), { recursive: true });
fs.writeFileSync(STRUCTURE_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(
  `Wrote ${payload.entries.length} entries to themes/_shared/token-colors.structure.json`,
);