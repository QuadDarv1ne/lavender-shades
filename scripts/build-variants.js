#!/usr/bin/env node
// Build both Marketplace variants from a single source tree.
//
// The extension is published twice under different publishers:
//   1. maestro7it   -> lavender-shades-themes  ("Lavender Shades Themes")
//   2. QuadDarv1ne  -> lavender-shades-pro     ("Lavender Shades Pro")
//
// vsce packages the whole directory, so for each variant we temporarily patch
// package.json (publisher/name/displayName), run vsce, then restore the
// original file verbatim. The restore always runs, even if packaging fails.

const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pkgPath = path.join(root, "package.json");

const variants = [
  {
    publisher: "maestro7it",
    name: "lavender-shades-themes",
    displayName: "Lavender Shades Themes",
  },
  {
    publisher: "QuadDarv1ne",
    name: "lavender-shades-pro",
    displayName: "Lavender Shades Pro",
  },
];

const original = fs.readFileSync(pkgPath, "utf8");
const base = JSON.parse(original);

function build(variant) {
  const pkg = {
    ...base,
    publisher: variant.publisher,
    name: variant.name,
    displayName: variant.displayName,
  };
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");

  const expected = `${variant.name}-${base.version}.vsix`;
  const target = path.join(root, expected);
  if (fs.existsSync(target)) {
    fs.rmSync(target);
  }

  console.log(
    `\n==> Packaging ${variant.publisher}.${variant.name} (${variant.displayName}) v${base.version}`,
  );
  execSync("npm exec --no -- @vscode/vsce package --no-dependencies", {
    cwd: root,
    stdio: "inherit",
  });

  if (!fs.existsSync(target)) {
    throw new Error(`Expected package was not produced: ${expected}`);
  }
  return expected;
}

const built = [];
try {
  for (const variant of variants) {
    built.push(build(variant));
  }
} finally {
  // Always restore the source manifest, even on failure.
  fs.writeFileSync(pkgPath, original, "utf8");
}

console.log("\nBuilt packages:");
for (const file of built) {
  console.log(`  - ${file}`);
}
