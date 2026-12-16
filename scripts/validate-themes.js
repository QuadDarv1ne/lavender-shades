const fs = require("fs");
const path = require("path");
const {
  contrast,
  contrastOnOverlay,
  isValidHex,
  parseHex,
} = require("./color-contrast");
const {
  loadStructure,
  compareTokenColors,
} = require("./lib/token-colors-structure");

const root = path.resolve(__dirname, "..");

let tokenStructure = null;
let workbenchKeySet = null;

const argv = process.argv.slice(2);
const warnOnly = argv.includes("--warn-only");
const jsonOutput = argv.includes("--json");

const errors = [];
const warnings = [];
let themeCount = 0;

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

try {
  tokenStructure = loadStructure();
} catch (error) {
  warn(`Shared tokenColors structure unavailable: ${error.message}`);
}

const workbenchKeysPath = path.join(
  root,
  "themes/_shared/workbench-color-keys.json",
);
if (fs.existsSync(workbenchKeysPath)) {
  try {
    const catalog = JSON.parse(fs.readFileSync(workbenchKeysPath, "utf8"));
    if (Array.isArray(catalog.keys)) {
      workbenchKeySet = new Set(catalog.keys);
    }
  } catch (error) {
    warn(`workbench-color-keys.json unreadable: ${error.message}`);
  }
}

function warnIfTooBright(themeLabel, itemLabel, foreground, background, isDark) {
  if (!isDark || !isValidHex(foreground) || !isValidHex(background)) return;
  const ratio = contrast(foreground, background);
  if (ratio > MAX_DARK_CONTRAST) {
    warn(
      `${themeLabel}: ${itemLabel} very bright ${ratio.toFixed(2)}:1 (${foreground} on ${background}); try npm run polish`,
    );
  }
}

function readJson(filePath, location) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    fail(`${location}: ${error.message}`);
    return null;
  }
}

// Core UI colors every theme must define. Derived from the intersection of the
// keys used across the shipped themes and by scripts/generate-previews.ps1.
// Modern workbench keys; missing keys trigger a warning (not a hard fail).
const RECOMMENDED_COLORS = [
  "chat.slashCommandBackground",
  "chat.slashCommandForeground",
  "inlineChat.background",
  "inlineChatInput.background",
  "editorGhostText.foreground",
  "editorBracketHighlight.foreground1",
];

const REQUIRED_COLORS = [
  "editor.background",
  "editor.foreground",
  "editorCursor.foreground",
  "editorLineNumber.foreground",
  "editor.lineHighlightBackground",
  "sideBar.background",
  "sideBar.foreground",
  "sideBarTitle.foreground",
  "activityBar.background",
  "activityBar.foreground",
  "statusBar.background",
  "statusBar.foreground",
  "titleBar.activeBackground",
  "titleBar.activeForeground",
  "tab.activeBackground",
  "tab.activeForeground",
  "tab.inactiveBackground",
  "tab.inactiveForeground",
  "editorGroupHeader.tabsBackground",
  "list.activeSelectionBackground",
  "list.activeSelectionForeground",
  "button.background",
  "button.foreground",
  "badge.background",
  "badge.foreground",
  "extensionButton.prominentBackground",
  "extensionButton.prominentForeground",
];

// UI foreground/background pairs that must meet WCAG AA (4.5:1). Pairs whose
// keys are missing from a theme are skipped.
const CONTRAST_PAIRS = [
  ["editor", "editor.background", "editor.foreground"],
  ["side bar", "sideBar.background", "sideBar.foreground"],
  ["activity bar", "activityBar.background", "activityBar.foreground"],
  ["title bar", "titleBar.activeBackground", "titleBar.activeForeground"],
  ["active tab", "tab.activeBackground", "tab.activeForeground"],
  ["inactive tab", "tab.inactiveBackground", "tab.inactiveForeground"],
  ["status bar", "statusBar.background", "statusBar.foreground"],
  [
    "debug status bar",
    "statusBar.debuggingBackground",
    "statusBar.debuggingForeground",
  ],
  ["badge", "badge.background", "badge.foreground"],
  [
    "extension button",
    "extensionButton.prominentBackground",
    "extensionButton.prominentForeground",
  ],
  [
    "active list item",
    "list.activeSelectionBackground",
    "list.activeSelectionForeground",
  ],
  ["input", "input.background", "input.foreground"],
  ["dropdown", "dropdown.background", "dropdown.foreground"],
  [
    "suggest widget",
    "editorSuggestWidget.background",
    "editorSuggestWidget.foreground",
  ],
  ["notifications", "notifications.background", "notifications.foreground"],
  ["terminal", "terminal.background", "terminal.foreground"],
  ["breadcrumb", "breadcrumb.background", "breadcrumb.foreground"],
  ["inactive panel title", "panel.background", "panelTitle.inactiveForeground"],
  [
    "side bar section header",
    "sideBar.background",
    "sideBarSectionHeader.foreground",
  ],
  [
    "suggest widget selection",
    "editorSuggestWidget.selectedBackground",
    "editorSuggestWidget.selectedForeground",
  ],
  ["list hover", "list.hoverBackground", "list.hoverForeground"],
  [
    "inactive list item",
    "list.inactiveSelectionBackground",
    "list.inactiveSelectionForeground",
  ],
  ["hyperlink", "editor.background", "textLink.foreground"],
  [
    "modified file",
    "sideBar.background",
    "gitDecoration.modifiedResourceForeground",
  ],
  ["input placeholder", "input.background", "input.placeholderForeground"],
  ["menu", "menu.background", "menu.foreground"],
  ["quick input", "quickInput.background", "quickInput.foreground"],
  [
    "editor widget",
    "editorWidget.background",
    "editorWidget.foreground",
  ],
];

const MIN_PAIR_CONTRAST = 4.5;
const MIN_TOKEN_CONTRAST = 3;
const MIN_DIFF_OVERLAY_CONTRAST = 3;
const MAX_DARK_CONTRAST = 13;

const DIFF_OVERLAY_KEYS = [
  ["diff inserted text", "diffEditor.insertedTextBackground"],
  ["diff removed text", "diffEditor.removedTextBackground"],
];

const MERGE_OVERLAY_KEYS = [
  ["merge current content", "merge.currentContentBackground"],
  ["merge incoming content", "merge.incomingContentBackground"],
];

// Semantic scopes often drawn on top of the selection highlight.
const SEMANTIC_SELECTION_RE =
  /(method|function|variable|parameter|property|class|interface|enum|type)/;

// Secondary UI surfaces: quiet by design, so a lower floor is allowed.
const RELAXED_PAIRS = [
  ["line numbers", "editor.background", "editorLineNumber.foreground", 3.5],
  ["inactive activity bar icon", "activityBar.background", "activityBar.inactiveForeground", 3],
  [
    "ignored file",
    "sideBar.background",
    "gitDecoration.ignoredResourceForeground",
    3,
  ],
  ["focus border", "editor.background", "focusBorder", 3],
  ["focus border (side bar)", "sideBar.background", "focusBorder", 3],
  ["active tab border", "tab.activeBackground", "tab.activeBorder", 3],
  ["find match", "editor.background", "editor.findMatchBackground", 2.2],
];
const BANNER_PREVIEW = "lavender-shades-banner.png";
// README / docs only — not theme previews (excluded from .vsix via .vscodeignore).
const README_ONLY_PREVIEWS = new Set([
  BANNER_PREVIEW,
  "lavender-shades-poster.png",
]);
const README_FILES = ["README.md", "README.en.md"];

function checkHex(value, location) {
  if (typeof value !== "string" || !isValidHex(value)) {
    fail(`${location}: invalid color "${value}"`);
    return false;
  }
  return true;
}

const packageJson = readJson(path.join(root, "package.json"), "package.json");
if (!packageJson) {
  report();
  return;
}

const themes = packageJson.contributes?.themes;
if (!Array.isArray(themes) || themes.length === 0) {
  fail("No themes declared in package.json (contributes.themes)");
  report();
  return;
}
themeCount = themes.length;

const themeDirectory = path.join(root, "themes");
if (!fs.existsSync(themeDirectory)) {
  fail("Missing themes directory");
  report();
  return;
}
const themeFiles = fs
  .readdirSync(themeDirectory)
  .filter((file) => file.endsWith(".json"));
const registeredFiles = new Set();
const labels = new Set();
const paths = new Set();
const expectedPreviews = new Map();

if (packageJson.icon) {
  const iconPath = path.resolve(root, packageJson.icon);
  if (!fs.existsSync(iconPath)) {
    fail(`Missing extension icon: ${packageJson.icon}`);
  }
}

for (const theme of themes) {
  const errorsBeforeTheme = errors.length;

  if (typeof theme.label !== "string" || theme.label.length === 0) {
    fail("Theme label is missing");
    continue;
  }
  if (typeof theme.path !== "string" || theme.path.length === 0) {
    fail(`Theme path is missing: ${theme.label}`);
    continue;
  }

  const themePath = path.resolve(root, theme.path);
  if (labels.has(theme.label)) {
    fail(`Duplicate theme label: ${theme.label}`);
  }
  if (paths.has(themePath)) {
    fail(`Duplicate theme path: ${theme.path}`);
  }
  labels.add(theme.label);
  paths.add(themePath);

  if (!fs.existsSync(themePath)) {
    fail(`Missing theme file: ${theme.path}`);
    continue;
  }

  const data = readJson(themePath, theme.path);
  if (!data) {
    continue;
  }

  if (!data.name) {
    fail(`Theme name is missing: ${theme.path}`);
  } else if (data.name !== theme.label) {
    fail(
      `${theme.path}: manifest label "${theme.label}" does not match theme name "${data.name}"`,
    );
  }

  if (!["light", "dark", "hc"].includes(data.type)) {
    fail(`Invalid theme type: ${theme.path}`);
  } else if (data.type === "hc") {
    if (theme.uiTheme !== "hc-black" && theme.uiTheme !== "hc-light") {
      fail(
        `${theme.label}: hc theme needs uiTheme "hc-black" or "hc-light", got "${theme.uiTheme}"`,
      );
    }
  } else {
    const expectedUiTheme = data.type === "light" ? "vs" : "vs-dark";
    if (theme.uiTheme !== expectedUiTheme) {
      fail(
        `${theme.label}: uiTheme should be "${expectedUiTheme}" for a ${data.type} theme`,
      );
    }
  }

  if (!data.$schema) {
    warn(`${theme.label}: missing "$schema" property`);
  }

  if (!data.colors || typeof data.colors !== "object") {
    fail(`Missing colors: ${theme.path}`);
  }
  if (!Array.isArray(data.tokenColors)) {
    fail(`Missing tokenColors: ${theme.path}`);
  }

  if (tokenStructure) {
    for (const issue of compareTokenColors(data.tokenColors, tokenStructure)) {
      const label =
        issue.name ||
        (Array.isArray(issue.scope) ? issue.scope[0] : issue.scope) ||
        issue.kind;
      if (issue.kind === "count") {
        fail(
          `${theme.label}: tokenColors length ${issue.actual}, expected ${issue.expected} (shared structure)`,
        );
      } else if (issue.kind === "settings") {
        warn(
          `${theme.label}: tokenColors settings drift for "${label}" (run npm run report:token-drift)`,
        );
      } else {
        fail(
          `${theme.label}: tokenColors structure ${issue.kind} "${label}" (npm run report:token-drift)`,
        );
      }
    }
  }

  const themeFile = path.relative(themeDirectory, themePath);
  if (!themeFiles.includes(themeFile)) {
    fail(`Theme path must point to a JSON file in themes/: ${theme.path}`);
  }
  registeredFiles.add(themeFile);

  const colors = data.colors && typeof data.colors === "object" ? data.colors : {};
  if (workbenchKeySet) {
    const missing = [...workbenchKeySet].filter((key) => !(key in colors));
    if (missing.length > 0) {
      fail(
        `${theme.label}: missing ${missing.length} workbench color key(s) (e.g. ${missing.slice(0, 4).join(", ")}); run npm run apply:workbench-keys`,
      );
    }
  }
  const isDark =
    data.type === "dark" ||
    (data.type === "hc" && theme.uiTheme === "hc-black");

  for (const key of REQUIRED_COLORS) {
    if (!(key in colors)) {
      fail(`${theme.label}: missing required color "${key}"`);
    }
  }

  for (const key of RECOMMENDED_COLORS) {
    if (!(key in colors)) {
      warn(
        `${theme.label}: missing recommended color "${key}" (run npm run apply:extras)`,
      );
    }
  }

  for (const [key, value] of Object.entries(colors)) {
    checkHex(value, `${theme.label} colors["${key}"]`);
  }

  if (Array.isArray(data.tokenColors)) {
    for (const [index, rule] of data.tokenColors.entries()) {
      const settings = rule?.settings || {};
      if (settings.foreground) {
        checkHex(
          settings.foreground,
          `${theme.label} tokenColors[${index}].settings.foreground`,
        );
      }
      if (settings.background) {
        checkHex(
          settings.background,
          `${theme.label} tokenColors[${index}].settings.background`,
        );
      }
    }
  }

  for (const [scope, settings] of Object.entries(data.semanticTokenColors || {})) {
    const foreground =
      typeof settings === "string" ? settings : settings?.foreground;
    if (foreground) {
      checkHex(
        foreground,
        `${theme.label} semanticTokenColors["${scope}"]`,
      );
    }
  }

  const editorBackground = colors["editor.background"];
  if (!editorBackground) {
    fail(`Missing editor background: ${theme.path}`);
  } else if (isValidHex(editorBackground)) {
    if (Array.isArray(data.tokenColors)) {
      for (const [index, rule] of data.tokenColors.entries()) {
        const foreground = rule?.settings?.foreground;
        if (!foreground || !isValidHex(foreground)) continue;
        const ratio = contrast(foreground, editorBackground);
        if (ratio < MIN_TOKEN_CONTRAST) {
          fail(
            `${theme.label}: tokenColors[${index}] color ${foreground} against ${editorBackground} is ${ratio.toFixed(2)}:1`,
          );
        }
        warnIfTooBright(
          theme.label,
          `tokenColors[${index}]`,
          foreground,
          editorBackground,
          isDark,
        );
      }
    }

    for (const [scope, settings] of Object.entries(
      data.semanticTokenColors || {},
    )) {
      const foreground =
        typeof settings === "string" ? settings : settings?.foreground;
      if (!foreground || !isValidHex(foreground)) continue;
      const ratio = contrast(foreground, editorBackground);
      if (ratio < MIN_TOKEN_CONTRAST) {
        fail(
          `${theme.label}: semantic token ${scope} color ${foreground} against ${editorBackground} is ${ratio.toFixed(2)}:1`,
        );
      }
      warnIfTooBright(
        theme.label,
        `semantic ${scope}`,
        foreground,
        editorBackground,
        isDark,
      );
    }

    const selectionBg = colors["editor.selectionBackground"];
    if (selectionBg && isValidHex(selectionBg)) {
      for (const [scope, settings] of Object.entries(
        data.semanticTokenColors || {},
      )) {
        if (!SEMANTIC_SELECTION_RE.test(scope)) continue;
        const foreground =
          typeof settings === "string" ? settings : settings?.foreground;
        if (!foreground || !isValidHex(foreground)) continue;
        let ratio;
        try {
          ratio =
            parseHex(selectionBg).alpha === 1
              ? contrast(foreground, selectionBg)
              : contrastOnOverlay(foreground, selectionBg, editorBackground);
        } catch {
          continue;
        }
        if (ratio < MIN_TOKEN_CONTRAST) {
          warn(
            `${theme.label}: semantic "${scope}" on selection is ${ratio.toFixed(2)}:1 ` +
              `(${foreground} over ${selectionBg})`,
          );
        }
      }
    }

    const mainText = colors["editor.foreground"];
    if (mainText) {
      warnIfTooBright(
        theme.label,
        "editor text",
        mainText,
        editorBackground,
        isDark,
      );
    }

    for (const [label, overlayKey] of DIFF_OVERLAY_KEYS) {
      const overlay = colors[overlayKey];
      if (!overlay || !mainText || !isValidHex(overlay) || !isValidHex(mainText)) {
        continue;
      }
      try {
        const ratio = contrastOnOverlay(mainText, overlay, editorBackground);
        if (ratio < MIN_DIFF_OVERLAY_CONTRAST) {
          warn(
            `${theme.label}: ${label} effective contrast is ${ratio.toFixed(2)}:1 ` +
              `(${mainText} on ${overlayKey} over ${editorBackground})`,
          );
        }
      } catch (error) {
        warn(`${theme.label}: ${label} contrast check skipped: ${error.message}`);
      }
    }

    for (const [label, overlayKey] of MERGE_OVERLAY_KEYS) {
      const overlay = colors[overlayKey];
      if (!overlay || !mainText || !isValidHex(overlay) || !isValidHex(mainText)) {
        continue;
      }
      try {
        const ratio = contrastOnOverlay(mainText, overlay, editorBackground);
        if (ratio < MIN_DIFF_OVERLAY_CONTRAST) {
          warn(
            `${theme.label}: ${label} effective contrast is ${ratio.toFixed(2)}:1 ` +
              `(${mainText} on ${overlayKey} over ${editorBackground})`,
          );
        }
      } catch (error) {
        warn(`${theme.label}: ${label} contrast check skipped: ${error.message}`);
      }
    }
  }

  for (const [label, backgroundKey, foregroundKey] of CONTRAST_PAIRS) {
    const background = colors[backgroundKey];
    const foreground = colors[foregroundKey];
    if (!background || !foreground) continue;
    if (!isValidHex(background) || !isValidHex(foreground)) continue;
    const ratio = contrast(foreground, background);
    if (ratio < MIN_PAIR_CONTRAST) {
      fail(
        `${theme.label}: ${label} contrast is ${ratio.toFixed(2)}:1 (${foreground} on ${background})`,
      );
    }
  }

  for (const [label, backgroundKey, foregroundKey, minimum] of RELAXED_PAIRS) {
    const background = colors[backgroundKey];
    const foreground = colors[foregroundKey];
    if (!background || !foreground) continue;
    if (!isValidHex(background) || !isValidHex(foreground)) continue;
    const ratio = contrast(foreground, background);
    if (ratio < minimum) {
      fail(
        `${theme.label}: ${label} contrast is ${ratio.toFixed(2)}:1 (${foreground} on ${background}), needs ${minimum}:1`,
      );
    }
  }

  const previewName = path
    .basename(theme.path)
    .replace(/-color-theme\.json$/, ".png");
  if (previewName === path.basename(theme.path)) {
    warn(
      `${theme.label}: theme file does not follow the "*-color-theme.json" naming convention`,
    );
  }
  expectedPreviews.set(previewName, theme.label);

  if (errors.length === errorsBeforeTheme) {
    log(`Theme OK: ${theme.label}`);
  }
}

const unregisteredFiles = themeFiles.filter((file) => !registeredFiles.has(file));
if (unregisteredFiles.length > 0) {
  fail(`Unregistered theme files: ${unregisteredFiles.join(", ")}`);
}

checkPreviews();
checkReadmes();
report();

function checkPreviews() {
  const previewDirectory = path.join(root, "preview");
  if (!fs.existsSync(previewDirectory)) {
    fail("Missing preview directory");
    return;
  }

  for (const [previewName, label] of expectedPreviews) {
    const previewPath = path.join(previewDirectory, previewName);
    if (!fs.existsSync(previewPath)) {
      fail(`${label}: missing preview image preview/${previewName}`);
      continue;
    }
    if (fs.statSync(previewPath).size === 0) {
      fail(`${label}: preview image preview/${previewName} is empty`);
    }
  }

  const previewFiles = fs
    .readdirSync(previewDirectory)
    .filter((file) => file.endsWith(".png"));
  const known = new Set([...expectedPreviews.keys(), ...README_ONLY_PREVIEWS]);
  const orphans = previewFiles.filter((file) => !known.has(file));
  if (orphans.length > 0) {
    warn(`Orphan preview images: ${orphans.join(", ")}`);
  }
}

function checkReadmes() {
  for (const readme of README_FILES) {
    const readmePath = path.join(root, readme);
    if (!fs.existsSync(readmePath)) {
      warn(`Missing ${readme}`);
      continue;
    }
    const content = fs.readFileSync(readmePath, "utf8");
    for (const [previewName, label] of expectedPreviews) {
      if (!content.includes(label)) {
        warn(`${readme}: theme "${label}" is not mentioned`);
      }
      if (!content.includes(`preview/${previewName}`)) {
        warn(`${readme}: missing preview link for "${label}" (preview/${previewName})`);
      }
    }
  }
}

function log(message) {
  if (!jsonOutput) {
    console.log(message);
  }
}

function report() {
  if (jsonOutput) {
    console.log(
      JSON.stringify(
        {
          themes: themeCount,
          errors,
          warnings,
          ok: errors.length === 0,
        },
        null,
        2,
      ),
    );
  } else {
    for (const message of warnings) {
      console.warn(`WARN  ${message}`);
    }
    for (const message of errors) {
      console.error(`ERROR ${message}`);
    }
    console.log(
      `Validated ${themeCount} theme(s): ` +
        `${errors.length} error(s), ${warnings.length} warning(s)`,
    );
  }

  if (errors.length > 0 && !warnOnly) {
    process.exitCode = 1;
  }
}
