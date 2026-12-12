# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
- MIT license.

### Theme palette reference

| Theme | Editor background | Foreground | Accent |
| --- | --- | --- | --- |
| Azure Dawn | `#E8EEF7` | `#1A2840` | `#2563EB` |
| Lilac Bloom | `#F2EDF9` | `#2A1B47` | `#7C3AED` |
| Midnight Lavender | `#241F44` | `#F5F0FF` | `#D4A8FF` |
