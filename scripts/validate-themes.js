const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);

function parseHex(hex) {
  const value = hex.replace("#", "");
  if (!/^[0-9A-Fa-f]{6}(?:[0-9A-Fa-f]{2})?$/.test(value)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    channels: [0, 2, 4].map((offset) =>
      parseInt(value.slice(offset, offset + 2), 16),
    ),
    alpha: value.length === 8 ? parseInt(value.slice(6, 8), 16) / 255 : 1,
  };
}

function luminance(channels) {
  const linearChannels = channels.map((value) => {
    const normalized = value / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * linearChannels[0] +
    0.7152 * linearChannels[1] +
    0.0722 * linearChannels[2]
  );
}

function contrast(foreground, background) {
  const foregroundColor = parseHex(foreground);
  const backgroundColor = parseHex(background);
  assert(
    backgroundColor.alpha === 1,
    `Contrast background must be opaque: ${background}`,
  );
  const visibleForeground = foregroundColor.channels.map(
    (channel, index) =>
      channel * foregroundColor.alpha +
      backgroundColor.channels[index] * (1 - foregroundColor.alpha),
  );
  const foregroundLuminance = luminance(visibleForeground);
  const backgroundLuminance = luminance(backgroundColor.channels);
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

const themeDirectory = path.join(root, "themes");
const themeFiles = fs
  .readdirSync(themeDirectory)
  .filter((file) => file.endsWith(".json"));
const registeredFiles = new Set();
const labels = new Set();
const paths = new Set();

if (packageJson.icon) {
  assert(
    fs.existsSync(path.resolve(root, packageJson.icon)),
    `Missing extension icon: ${packageJson.icon}`,
  );
}

for (const theme of themes) {
  assert(
    typeof theme.label === "string" && theme.label.length > 0,
    "Theme label is missing",
  );
  assert(
    typeof theme.path === "string" && theme.path.length > 0,
    `Theme path is missing: ${theme.label}`,
  );

  const themePath = path.resolve(root, theme.path);
  assert(!labels.has(theme.label), `Duplicate theme label: ${theme.label}`);
  assert(!paths.has(themePath), `Duplicate theme path: ${theme.path}`);
  labels.add(theme.label);
  paths.add(themePath);
  assert(fs.existsSync(themePath), `Missing theme file: ${theme.path}`);

  const data = JSON.parse(fs.readFileSync(themePath, "utf8"));
  assert(Boolean(data.name), `Theme name is missing: ${theme.path}`);
  assert(
    data.name === theme.label,
    `${theme.path}: manifest label "${theme.label}" does not match theme name "${data.name}"`,
  );
  assert(["light", "dark"].includes(data.type), `Invalid theme type: ${theme.path}`);
  const expectedUiTheme = data.type === "light" ? "vs" : "vs-dark";
  assert(
    theme.uiTheme === expectedUiTheme,
    `${theme.label}: uiTheme should be "${expectedUiTheme}" for a ${data.type} theme`,
  );
  assert(data.colors && typeof data.colors === "object", `Missing colors: ${theme.path}`);
  assert(Array.isArray(data.tokenColors), `Missing tokenColors: ${theme.path}`);

  const themeFile = path.relative(themeDirectory, themePath);
  assert(
    themeFiles.includes(themeFile),
    `Theme path must point to a JSON file in themes/: ${theme.path}`,
  );
  registeredFiles.add(themeFile);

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

const unregisteredFiles = themeFiles.filter((file) => !registeredFiles.has(file));
assert(
  unregisteredFiles.length === 0,
  `Unregistered theme files: ${unregisteredFiles.join(", ")}`,
);
