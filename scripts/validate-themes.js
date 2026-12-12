const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);

function parseHex(hex) {
  const value = hex.replace("#", "").slice(0, 6);
  if (!/^[0-9A-Fa-f]{6}$/.test(value)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [0, 2, 4].map((offset) =>
    parseInt(value.slice(offset, offset + 2), 16),
  );
}

function luminance(hex) {
  const channels = parseHex(hex).map((value) => {
    const normalized = value / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * channels[0] +
    0.7152 * channels[1] +
    0.0722 * channels[2]
  );
}

function contrast(foreground, background) {
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const themes = packageJson.contributes?.themes;
assert(Array.isArray(themes) && themes.length > 0, "No themes declared");

for (const theme of themes) {
  const themePath = path.join(root, theme.path);
  assert(fs.existsSync(themePath), `Missing theme file: ${theme.path}`);

  const data = JSON.parse(fs.readFileSync(themePath, "utf8"));
  assert(Boolean(data.name), `Theme name is missing: ${theme.path}`);
  assert(["light", "dark"].includes(data.type), `Invalid theme type: ${theme.path}`);
  assert(data.colors && typeof data.colors === "object", `Missing colors: ${theme.path}`);
  assert(Array.isArray(data.tokenColors), `Missing tokenColors: ${theme.path}`);

  const editorBackground = data.colors["editor.background"];
  assert(editorBackground, `Missing editor background: ${theme.path}`);

  for (const rule of data.tokenColors) {
    const foreground = rule.settings?.foreground;
    if (!foreground) continue;
    const ratio = contrast(foreground, editorBackground);
    assert(
      ratio >= 3,
      `${theme.label}: token color ${foreground} against ${editorBackground} is ${ratio.toFixed(2)}:1`,
    );
  }

  for (const [scope, settings] of Object.entries(data.semanticTokenColors || {})) {
    const foreground =
      typeof settings === "string" ? settings : settings?.foreground;
    if (!foreground) continue;
    const ratio = contrast(foreground, editorBackground);
    assert(
      ratio >= 3,
      `${theme.label}: semantic token ${scope} color ${foreground} against ${editorBackground} is ${ratio.toFixed(2)}:1`,
    );
  }

  const pairs = [
    ["badge", "badge.background", "badge.foreground", 4.5],
    ["extension button", "extensionButton.prominentBackground", "extensionButton.prominentForeground", 4.5],
    ["inactive tab", "tab.inactiveBackground", "tab.inactiveForeground", 4.5],
    ["status bar", "statusBar.background", "statusBar.foreground", 4.5],
    ["debug status bar", "statusBar.debuggingBackground", "statusBar.debuggingForeground", 4.5],
    ["active list item", "list.activeSelectionBackground", "list.activeSelectionForeground", 4.5],
  ];

  for (const [label, backgroundKey, foregroundKey, minimum] of pairs) {
    const background = data.colors[backgroundKey];
    const foreground = data.colors[foregroundKey];
    if (!background || !foreground) continue;
    const ratio = contrast(foreground, background);
    assert(
      ratio >= minimum,
      `${theme.label}: ${label} contrast is ${ratio.toFixed(2)}:1 (${foreground} on ${background})`,
    );
  }

  console.log(`Theme OK: ${theme.label}`);
}
