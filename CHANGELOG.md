# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Azure Dawn High Contrast: readable body text on white (`editor.foreground`,
  inactive selection, list search highlight); HC generator no longer lightens
  list/status foreground against the editor background.
- Restored author `icon.png`, `preview/lavender-shades-banner.png`, and the 25
  hand-made theme mockups overwritten by Node generators; `npm run banner` /
  `icon` / `previews` default to PowerShell again; Node scripts require `--force`
  to replace existing artwork.

## [1.0.1] - 2026-12-16

### Added

- Shared `tokenColors` scope structure (`themes/_shared/token-colors.structure.json`)
  with `npm run extract:token-structure` and `npm run report:token-drift`; enforced
  in `npm run validate`.
- `npm run report:similarity -- --key-drift` and `npm run apply:workbench-keys`;
  `workbench-color-keys.json` catalogs 334 workbench `colors` keys across all themes.
- Three **high contrast** themes: Midnight Lavender HC, Sapphire Night HC,
  Azure Dawn HC (`type: hc`, `uiTheme: hc-black` / `hc-light`); `npm run generate:hc`.
- **Product icon theme** *Lavender Shades Icons* (`icon-themes/`, `docs/product-icon-theme.md`).
- Node generators for extension **icon** and README **banner** (`npm run icon`, `npm run banner`).
- Chat, inline chat and ghost-text workbench colors in all themes; helpers
  `npm run apply:extras` / `apply:extras:dry`.
- `scripts/verify-vsix.js` (`npm run verify:vsix`) and stricter CI packaging
  checks; pinned `@vscode/vsce` with `package-lock.json`.
- `CONTRIBUTING.md`, GitHub issue templates, `.vscode/launch.json`, and
  `CODE_OF_CONDUCT.md`.
- Bracket pair colorization (`npm run apply:brackets`), terminal cursor
  harmonization, testing / unicode UI colors (`npm run apply:testing`).
- Theme similarity reports (`report:similarity`, `report:similarity:deep`).
- Cross-platform previews (`generate-previews.js`, `sharp`), all PNGs regenerated.
- `docs/theme-picker.md`, `docs/open-vsx.md`, `docs/ci-troubleshooting.md`,
  `docs/workbench-customizations.md`, `docs/manual-smoke-test.md`,
  `.github/ROADMAP.md`, optional `.githooks/pre-commit`, `npm run clean:artifacts`.
- Open VSX manual workflow; CI `workflow_dispatch`.
- `scripts/build-variants.js` (`npm run build:variants`): builds both
  Marketplace variants from one source tree — `lavender-shades-themes` for
  publisher `maestro7it` and `lavender-shades-pro` for publisher `QuadDarv1ne`
  — restoring `package.json` after each build.
- `Release` workflow: on a `v*` tag, validates the themes, builds both
  variants and attaches both `.vsix` files to the GitHub Release.
- `scripts/polish-contrast.js` (`npm run polish`, `npm run polish:dry`):
  readability pass that darkens light-theme tokens below 4.5:1 and dims dark
  themes above 13:1 while preserving hue and saturation.

- `scripts/polish-ui.js` (`npm run polish:ui`, `npm run polish:ui:dry`):
  workbench readability pass covering panel titles, breadcrumbs, side bar
  headers, menus, quick input, hover widgets, hyperlinks, git decorations,
  placeholders, focus borders, active tab borders and search highlights.

### Changed

- `polish-semantic-selection.js` balances readability on selection and editor
  background; `polish-ui.js` covers status bar and active list items.
- Validator accepts `type: hc` and checks manifest `uiTheme` for HC themes.
- README (ru/en): twenty-eight themes, HC previews, Rutube install notes, product icons.
- `.vscodeignore` excludes draft files so VSIX stays compact (~1.8 MB with HC previews).
- README (ru/en): recommended editor settings, theme picker link.
- Validator: diff/merge overlay readability, semantic tokens on selection
  (warnings), dark-theme brightness cap (13:1).
- `npm run previews` uses Node; PowerShell kept as `previews:ps`.
- GitHub Release workflow enables auto-generated release notes.
- Improved reading comfort in every theme: all token colors now sit between
  4.5:1 and 12.9:1 against their editor background. The three light themes
  (Azure Dawn, Lilac Bloom, Quiet Dawn) gained readable syntax colors —
  previously 107–130 tokens were below 4.5:1 — and the harsh near-white tokens
  in fifteen dark themes (up to 16.3:1) are softened. Regenerated all theme
  previews.
- Workbench polish across 25 themes (140 UI colors): unreadable UI text is
  fixed (search-hit highlight was 1.04–1.18:1 on selected list rows in the
  light themes, placeholders 1.92:1, hyperlinks 3.55:1), faint panel titles,
  breadcrumbs and side bar headers are lifted to 4.5:1, focus borders and
  active tab borders reach 3:1, and UI text brighter than 13:1 is dimmed so no
  panel item glares. Light themes no longer show washed-out line numbers.
- `validate-themes.js` now checks 22 additional UI foreground/background pairs
  plus relaxed floors for line numbers, inactive icons, ignored files, focus
  borders and search highlights, so these regressions fail CI.
- README ru/en: the support banner is now a link to the Maestro7IT Rutube
  channel, and a centered "Support the project" button plus compact channel
  buttons (Rutube, VK, VK Video, Stepik, school site) sit right before the
  closing thank-you line.

- Renamed the package to `lavender-shades-themes` ("Lavender Shades Themes",
  publisher `maestro7it`); a second publication under publisher `QuadDarv1ne`
  uses the name `lavender-shades-pro` ("Lavender Shades Pro"). The display
  name "Lavender Shades" was already taken on the Marketplace.

### Added

- Added three original city-night-inspired themes: Night Signal, Rainlit Avenue and Quiet Dawn.
- Added Prism Haze, a dark theme inspired by the supplied pink-to-cyan palette.
- Added Sapphire Night, a deep blue theme with vivid sapphire accents.
- Added Electric Tide, using the supplied indigo-to-cyan palette.
- Added two Sapphire Night variations: Sapphire Glow and Sapphire Mist.
- Added the warm orange Amber Ember and deep pink Rose Bloom themes.
- Updated Rose Bloom with the Lavender Pink accent (`#FBA0E3`).
- Added Royal Blue, Azure Pulse, Persian Blue, Blue Degree and Aqua Current from the supplied color swatches.
- Added Emerald Grove and Golden Hour to complete the 25-theme collection.
- Refined the blue theme variants with more distinct background, UI and syntax palettes.
- Added an original cosmic README banner with the supplied ten-color spectrum.
- Added generated previews and palette documentation for all twenty-five themes.
- Reworked the 512 × 512 extension icon as an eight-petal color mark with rounded corners, an angled `maestro7it` signature and the author's script-style name.
- Extended `scripts/validate-themes.js` into a full validator: it now checks every hex color, required `colors` keys, per-theme preview images, orphan previews and README theme-list synchronization, collects errors and warnings into a summary report, and supports `--warn-only` and `--json` modes (`npm run validate:report`, `npm run validate:json`).
- Added `isValidHex`/`parseHex` to `scripts/color-contrast.js` with 3/4/6/8-digit hex support, and new unit tests covering shorthand, translucent and malformed colors.

### Changed

- Removed the duplicate icon image from both README headers; the package icon remains configured in the manifest.
- Registered five new dark themes (Cosmic Haze, Deep Nebula, Mauve Night, Nebula Core and Violet Dust); all eight themes are included in the 1.0.1 VSIX.
- Reduced the interface background brightness across the three original themes by 8%.
- Darkened low-contrast syntax colors in the light themes to preserve readability.
- Muted saturated accents and softened near-white text across all eight themes.
- Added regenerated visual previews for all eight themes.
- Updated both READMEs to show the current theme palettes.
- Replaced the extension icon with the Lavender Shades nebula artwork.
- Improved text contrast in inactive tabs and extension buttons for the light themes.
- Fixed the badge and status-bar text colors in the Azure Dawn and Lilac Bloom themes.
- Added automated theme structure and contrast validation to CI.
- Reworked the support section: replaced the SBP QR code with a combined "Support / Subscribe" banner and added Maestro7IT school and ORCID QR codes to the contacts; excluded support QR codes from the VSIX package.
- Refreshed the palettes of thirteen dark themes and regenerated their previews.
- Fixed the Electric Tide extension button contrast (white text on `#385eff`, hover `#2f6cf5`) to pass the contrast validator.
- Marketplace listing polish: extended `description` (readability, WCAG, semantic highlighting), category `Other`, keywords `Semantic Highlighting` and `WCAG`, sidebar badges (license, latest release), explicit `qna: marketplace`; sponsor link (`sponsor.url`) pointing to the "Support the author" section.

### Fixed

- Duplicate `withAlpha` in `scripts/hsl.js`; alpha replacement for `#RRGGBBAA`.

## [1.0.0] - 2026-12-13

### Added

- Initial release.
- Three VS Code color themes by Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7):
  - **Azure Dawn** — light theme, light blue-gray backgrounds with blue accents.
  - **Lilac Bloom** — light theme, light lavender backgrounds with soft purple accents.
  - **Midnight Lavender** — dark theme, dark purple backgrounds with pastel purple accents.
- Extension manifest (`package.json`) registering all three themes.
- Preview PNG for each theme.
- Support-the-author section in both READMEs with the SBP (T-Bank) QR code.
- Collapsible bank-transfer details block (recipient, bank, account, BIC) under the support section.
- Extension icon (`icon.png`) following the dawn-to-midnight arc of the three themes.
- Marketplace metadata in `package.json`: `icon`, `galleryBanner`, `repository`, `bugs`, `homepage`, updated `engines` (VS Code 1.74+), extra keywords.
- Semantic highlighting (`semanticTokenColors`) in all three themes, mapped from each theme's own palette: classes/interfaces/enums, functions/methods, properties, constants, template strings, documentation comments, modifiers, variables/parameters, type parameters.
- CI workflow (`.github/workflows/ci.yml`): JSON validation, theme manifest checks and VSIX packaging on every push/PR.
- Accessibility pass: syntax colors below WCAG 3:1 against the editor background were darkened within their hue — Azure Dawn template braces `{{ }}` (#8FB0D9 → #4E82C3) and markdown markers (#5A8DC8 → #4B82C3), Lilac Bloom template braces (#AB8FD2 → #9572C6). All token colors in all themes now meet 3:1.
- `CHANGELOG.md` is now included in the VSIX (Marketplace "Changelog" tab).
- MIT license.

### Theme palette reference

| Theme | Editor background | Foreground | Accent |
| --- | --- | --- | --- |
| Azure Dawn | `#E8EEF7` | `#1A2840` | `#2563EB` |
| Lilac Bloom | `#F2EDF9` | `#2A1B47` | `#7C3AED` |
| Midnight Lavender | `#241F44` | `#F5F0FF` | `#D4A8FF` |
