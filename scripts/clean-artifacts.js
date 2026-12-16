#!/usr/bin/env node
// Remove local build artifacts (.vsix) from the repo root.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
let removed = 0;
for (const file of fs.readdirSync(root)) {
  if (!file.endsWith(".vsix")) continue;
  fs.rmSync(path.join(root, file));
  console.log(`Removed ${file}`);
  removed++;
}
console.log(removed ? `Done (${removed} file(s)).` : "No .vsix files in repo root.");