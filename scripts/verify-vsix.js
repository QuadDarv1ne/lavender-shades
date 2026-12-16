#!/usr/bin/env node
// Verify packaged .vsix files: names, version, and expected extension contents.

const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const version = pkg.version;

const expectedVariants = [
  { publisher: "maestro7it", name: "lavender-shades-themes" },
  { publisher: "QuadDarv1ne", name: "lavender-shades-pro" },
];

const FORBIDDEN_ENTRIES = [
  /^scripts\//,
  /^\.tilda_tmp/,
  /^todo\.md$/i,
  /^\.github\//,
  /^\.tilda_tmp_/,
  /^\.githooks\//,
];

function normalizeEntry(entry) {
  return entry.replace(/\\/g, "/").replace(/^extension\//, "");
}

function listVsixEntries(vsixPath) {
  const out = execSync(`npm exec --no -- @vscode/vsce ls "${vsixPath}"`, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(normalizeEntry);
}

function hasEntry(entries, suffix) {
  const want = suffix.replace(/\\/g, "/");
  return entries.some((e) => e === want || e.endsWith(`/${want}`));
}

let failed = false;

const vsixFiles = fs.readdirSync(root).filter((f) => f.endsWith(".vsix"));
if (vsixFiles.length !== expectedVariants.length) {
  console.error(
    `Expected ${expectedVariants.length} VSIX file(s), found ${vsixFiles.length}: ${vsixFiles.join(", ") || "(none)"}`,
  );
  failed = true;
}

for (const variant of expectedVariants) {
  const fileName = `${variant.name}-${version}.vsix`;
  const vsixPath = path.join(root, fileName);
  if (!fs.existsSync(vsixPath)) {
    console.error(`Missing package: ${fileName}`);
    failed = true;
    continue;
  }

  const entries = listVsixEntries(vsixPath);

  const required = [
    "package.json",
    "icon.png",
    "README.md",
  ];
  for (const theme of pkg.contributes.themes) {
    required.push(theme.path.replace(/^\.\//, "").replace(/\\/g, "/"));
  }

  for (const item of required) {
    if (!hasEntry(entries, item)) {
      console.error(`${fileName}: missing ${item}`);
      failed = true;
    }
  }

  for (const entry of entries) {
    if (FORBIDDEN_ENTRIES.some((re) => re.test(entry))) {
      console.error(`${fileName}: must not package ${entry}`);
      failed = true;
    }
  }

  if (!failed) {
    console.log(
      `OK: ${fileName} (${entries.length} entries, ${pkg.contributes.themes.length} themes)`,
    );
  }
}

if (failed) {
  process.exit(1);
}