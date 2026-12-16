#!/usr/bin/env node
// Compare every theme's tokenColors against themes/_shared/token-colors.structure.json.
// Usage: node scripts/report-token-colors-drift.js [--json] [--fix-order] [--dry]

const fs = require("node:fs");
const path = require("node:path");
const {
  loadStructure,
  compareTokenColors,
  reorderTokenColors,
} = require("./lib/token-colors-structure");

const root = path.resolve(__dirname, "..");
const themeDir = path.join(root, "themes");
const jsonOut = process.argv.includes("--json");
const fixOrder = process.argv.includes("--fix-order");
const dry = process.argv.includes("--dry");

const structure = loadStructure();
const files = fs
  .readdirSync(themeDir)
  .filter((f) => f.endsWith("-color-theme.json"))
  .sort();

const report = [];
let themesWithIssues = 0;

for (const file of files) {
  const full = path.join(themeDir, file);
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  const issues = compareTokenColors(data.tokenColors, structure);
  if (issues.length === 0) {
    if (fixOrder) {
      const reordered = reorderTokenColors(data.tokenColors, structure);
      if (reordered && JSON.stringify(reordered) !== JSON.stringify(data.tokenColors)) {
        report.push({ file, name: data.name, issues: [{ kind: "order" }] });
        if (!dry) {
          data.tokenColors = reordered;
          fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n", "utf8");
        }
      }
    }
    continue;
  }
  themesWithIssues++;
  report.push({ file, name: data.name, issues });

  if (fixOrder && !issues.some((i) => i.kind === "missing" || i.kind === "extra")) {
    const reordered = reorderTokenColors(data.tokenColors, structure);
    if (reordered && !dry) {
      data.tokenColors = reordered;
      fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n", "utf8");
    }
  }
}

if (jsonOut) {
  console.log(JSON.stringify({ themesWithIssues, report }, null, 2));
  process.exit(themesWithIssues > 0 ? 1 : 0);
}

if (themesWithIssues === 0) {
  console.log(
    `All ${files.length} theme(s) match token-colors.structure.json (${structure.entries.length} scopes).`,
  );
  process.exit(0);
}

console.log(
  `${themesWithIssues} theme(s) drift from shared tokenColors structure:\n`,
);
for (const row of report) {
  if (!row.issues?.length) continue;
  console.log(`  ${row.name} (${row.file})`);
  for (const issue of row.issues.slice(0, 8)) {
    if (issue.kind === "count") {
      console.log(
        `    count: expected ${issue.expected}, got ${issue.actual}`,
      );
    } else if (issue.kind === "settings") {
      console.log(`    settings mismatch: ${issue.name || scopeLabel(issue.scope)}`);
    } else {
      console.log(`    ${issue.kind}: ${issue.name || scopeLabel(issue.scope)}`);
    }
  }
  if (row.issues.length > 8) {
    console.log(`    … +${row.issues.length - 8} more`);
  }
}

function scopeLabel(scope) {
  if (Array.isArray(scope)) return scope[0] || "";
  return scope || "";
}

process.exit(1);