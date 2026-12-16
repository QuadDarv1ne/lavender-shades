// Shared tokenColors scope / settings shape (no palette colors).
const fs = require("node:fs");
const path = require("node:path");

const STRUCTURE_PATH = path.resolve(
  __dirname,
  "../../themes/_shared/token-colors.structure.json",
);

function scopeKey(scope) {
  if (!scope) return "";
  const parts = Array.isArray(scope) ? scope : [scope];
  return [...parts].sort().join("\0");
}

function stripColorSettings(settings = {}) {
  const out = { ...settings };
  delete out.foreground;
  delete out.background;
  return out;
}

function structureEntry(entry) {
  const extra = stripColorSettings(entry.settings || {});
  const row = {
    name: entry.name ?? "",
    scope: entry.scope,
  };
  if (Object.keys(extra).length > 0) {
    row.settings = extra;
  }
  return row;
}

function loadStructure() {
  if (!fs.existsSync(STRUCTURE_PATH)) {
    throw new Error(`Missing ${STRUCTURE_PATH}. Run npm run extract:token-structure.`);
  }
  const data = JSON.parse(fs.readFileSync(STRUCTURE_PATH, "utf8"));
  if (!Array.isArray(data.entries)) {
    throw new Error("token-colors.structure.json: expected { entries: [] }");
  }
  return data;
}

function indexByScope(tokenColors) {
  const map = new Map();
  for (const entry of tokenColors || []) {
    const key = scopeKey(entry.scope);
    if (map.has(key)) {
      map.get(key).push(entry);
    } else {
      map.set(key, [entry]);
    }
  }
  return map;
}

function compareTokenColors(tokenColors, structure) {
  const entries = structure.entries;
  const byScope = indexByScope(tokenColors);
  const issues = [];

  if ((tokenColors || []).length !== entries.length) {
    issues.push({
      kind: "count",
      expected: entries.length,
      actual: (tokenColors || []).length,
    });
  }

  const seen = new Set();
  for (const tpl of entries) {
    const key = scopeKey(tpl.scope);
    seen.add(key);
    const matches = byScope.get(key) || [];
    if (matches.length === 0) {
      issues.push({ kind: "missing", scope: tpl.scope, name: tpl.name });
      continue;
    }
    if (matches.length > 1) {
      issues.push({ kind: "duplicate", scope: tpl.scope, count: matches.length });
    }
    const extra = stripColorSettings(matches[0].settings || {});
    const tplExtra = tpl.settings || {};
    const a = JSON.stringify(extra);
    const b = JSON.stringify(tplExtra);
    if (a !== b) {
      issues.push({
        kind: "settings",
        scope: tpl.scope,
        name: tpl.name,
        expected: tplExtra,
        actual: extra,
      });
    }
  }

  for (const [key, group] of byScope) {
    if (!seen.has(key)) {
      issues.push({
        kind: "extra",
        scope: group[0].scope,
        name: group[0].name,
      });
    }
  }

  return issues;
}

function reorderTokenColors(tokenColors, structure) {
  const byScope = indexByScope(tokenColors);
  const out = [];
  for (const tpl of structure.entries) {
    const key = scopeKey(tpl.scope);
    const matches = byScope.get(key);
    if (!matches?.length) {
      return null;
    }
    const src = matches.shift();
    out.push({
      name: tpl.name || src.name,
      scope: src.scope,
      settings: { ...src.settings },
    });
  }
  if ([...byScope.values()].some((g) => g.length > 0)) {
    return null;
  }
  return out;
}

module.exports = {
  STRUCTURE_PATH,
  scopeKey,
  structureEntry,
  loadStructure,
  compareTokenColors,
  reorderTokenColors,
};