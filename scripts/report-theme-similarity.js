#!/usr/bin/env node
// Report themes that share editor backgrounds or nearly identical color maps.
// Usage: node scripts/report-theme-similarity.js [--json] [--overlap 0.92]

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const jsonOut = process.argv.includes("--json");
const overlapIdx = process.argv.indexOf("--overlap");
const overlapMin =
  overlapIdx >= 0 ? Number(process.argv[overlapIdx + 1]) : 0;
const keyDrift = process.argv.includes("--key-drift");

const themes = [];

for (const file of fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))) {
  const data = JSON.parse(fs.readFileSync(path.join(themeDir, file), "utf8"));
  themes.push({
    name: data.name || file,
    file,
    background: data.colors?.["editor.background"]?.toLowerCase(),
    colors: data.colors || {},
  });
}

const byBackground = new Map();
for (const theme of themes) {
  if (!theme.background) continue;
  if (!byBackground.has(theme.background)) byBackground.set(theme.background, []);
  byBackground.get(theme.background).push(theme.name);
}

const duplicateBackgrounds = [...byBackground.entries()].filter(
  ([, names]) => names.length > 1,
);

function colorSimilarity(a, b) {
  const keys = new Set([...Object.keys(a.colors), ...Object.keys(b.colors)]);
  if (keys.size === 0) return 0;
  let matched = 0;
  for (const key of keys) {
    const va = a.colors[key];
    const vb = b.colors[key];
    if (va && vb && String(va).toLowerCase() === String(vb).toLowerCase()) {
      matched++;
    }
  }
  return matched / keys.size;
}

const nearDuplicates = [];
if (overlapMin > 0 && overlapMin <= 1) {
  for (let i = 0; i < themes.length; i++) {
    for (let j = i + 1; j < themes.length; j++) {
      const score = colorSimilarity(themes[i], themes[j]);
      if (score >= overlapMin) {
        nearDuplicates.push({
          a: themes[i].name,
          b: themes[j].name,
          score: Number(score.toFixed(3)),
        });
      }
    }
  }
}

function keyUnion(themes) {
  const all = new Set();
  for (const t of themes) {
    for (const k of Object.keys(t.colors)) all.add(k);
  }
  return all;
}

let keyDriftReport = [];
if (keyDrift && themes.length > 0) {
  const union = keyUnion(themes);
  const ref = themes[0];
  for (const theme of themes) {
    const missing = [...union].filter((k) => !(k in theme.colors));
    if (missing.length > 0) {
      keyDriftReport.push({
        name: theme.name,
        missingCount: missing.length,
        sample: missing.slice(0, 12),
      });
    }
  }
  keyDriftReport.sort((a, b) => b.missingCount - a.missingCount);
}

const report = { duplicateBackgrounds, nearDuplicates, keyDrift: keyDriftReport };

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

if (duplicateBackgrounds.length === 0) {
  console.log("No duplicate editor.background values across themes.");
} else {
  console.log("Themes sharing the same editor.background:\n");
  for (const [bg, names] of duplicateBackgrounds) {
    console.log(`  ${bg}: ${names.join(", ")}`);
  }
}

if (keyDrift) {
  const union = keyUnion(themes);
  if (keyDriftReport.length === 0) {
    console.log(
      `\nAll ${themes.length} themes define the same ${union.size} workbench color keys.`,
    );
  } else {
    console.log(
      `\nWorkbench color keys (union ${union.size}); themes missing keys vs full set:`,
    );
    for (const row of keyDriftReport.slice(0, 15)) {
      console.log(
        `  ${row.name}: missing ${row.missingCount} (e.g. ${row.sample.join(", ")})`,
      );
    }
  }
}

if (overlapMin > 0) {
  if (nearDuplicates.length === 0) {
    console.log(
      `\nNo theme pairs with ≥${(overlapMin * 100).toFixed(0)}% identical color keys.`,
    );
  } else {
    console.log(
      `\nTheme pairs with ≥${(overlapMin * 100).toFixed(0)}% identical color keys:`,
    );
    for (const { a, b, score } of nearDuplicates) {
      console.log(`  ${a} ↔ ${b}: ${(score * 100).toFixed(1)}%`);
    }
  }
}