# Lavender Shades

[![License: MIT](https://img.shields.io/badge/License-MIT-7C3AED.svg)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/LICENSE)
[![VS Code Theme](https://img.shields.io/badge/VS%20Code-Theme-2563EB.svg)](https://code.visualstudio.com)
[![Version](https://img.shields.io/badge/version-1.0.1-D4A8FF.svg)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/CHANGELOG.md)
[![CI](https://github.com/QuadDarv1ne/lavender-shades/actions/workflows/ci.yml/badge.svg)](https://github.com/QuadDarv1ne/lavender-shades/actions/workflows/ci.yml)
[![Документация RU](https://img.shields.io/badge/docs-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-blue)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/README.md)

**A trio of VS Code color themes: Azure Dawn (light blue), Lilac Bloom
(light purple) and Midnight Lavender (dark purple with pastel accents).**

The three themes follow a day-to-night arc — dawn, bloom, midnight.

| Azure Dawn | Lilac Bloom | Midnight Lavender |
| :---: | :---: | :---: |
| ![Azure Dawn](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/azure-dawn.png) | ![Lilac Bloom](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/lilac-bloom.png) | ![Midnight Lavender](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/midnight-lavender.png) |

**Author:** Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7) / Maksim Igorevich Dupley

**Email:** maksimqwe42@mail.ru

**Version:** 1.0.1

> 🇷🇺 Русская документация: [README.md](https://github.com/QuadDarv1ne/lavender-shades/blob/main/README.md)

---

## Themes

| Theme | Type | Editor BG | Accent | Description |
| --- | --- | --- | --- | --- |
| **Azure Dawn** | light | `#E8EEF7` | `#2563EB` | Light blue-gray backgrounds with blue accents. Like an early morning sky. |
| **Lilac Bloom** | light | `#F2EDF9` | `#7C3AED` | Light lavender backgrounds with soft purple accents. Like lilacs in full bloom. |
| **Midnight Lavender** | dark | `#241F44` | `#D4A8FF` | Dark purple backgrounds with pastel purple accents. Like a midnight lavender field. |

## Install

### Option A — Install the VSIX (fastest)

1. Download the latest `lavender-shades-*.vsix` from the
   [Releases](https://github.com/QuadDarv1ne/lavender-shades/releases) page.
2. Open VS Code.
3. Command Palette (`Ctrl/Cmd+Shift+P`) → **Extensions: Install from VSIX...**
4. Select the downloaded `.vsix` file.
5. Restart VS Code.
6. Command Palette → **Preferences: Color Theme** → pick
   `Azure Dawn`, `Lilac Bloom`, or `Midnight Lavender`.

### Option B — Build from source

```bash
git clone https://github.com/QuadDarv1ne/lavender-shades.git
cd lavender-shades
npx @vscode/vsce package     # produces lavender-shades-1.0.1.vsix
```

Then install the generated `.vsix` as in Option A.

### Option C — Manual install (no build tools)

1. Copy `themes/*.json` into `~/.vscode/extensions/lavender-shades/themes/`.
2. Copy `package.json` into `~/.vscode/extensions/lavender-shades/`.
3. Restart VS Code.
4. Command Palette → **Preferences: Color Theme** → pick one of the three.

## Repository structure

```
lavender-shades/
├── .gitignore                              # git exclusions
├── .vscodeignore                           # exclusions when packing the VSIX
├── CHANGELOG.md                            # release history and palette tables
├── LICENSE                                 # MIT license
├── icon.png                                # extension icon for the Marketplace
├── package.json                            # extension manifest: registers all three themes
├── preview/                                # theme preview screenshots
│   ├── azure-dawn.png
│   ├── lilac-bloom.png
│   ├── midnight-lavender.png
│   └── support-sbp-qr.png                  # SBP QR code for supporting the author
└── themes/                                 # theme JSON files
    ├── azure-dawn-color-theme.json         # light: blue-gray early morning sky
    ├── lilac-bloom-color-theme.json        # light: blooming lavender
    └── midnight-lavender-color-theme.json  # dark: lavender midnight
```

## Development

Each theme is a standalone JSON file under `themes/`. To tweak a theme:

1. Open the corresponding `themes/<name>-color-theme.json`.
2. Edit the `colors` (UI chrome) or `tokenColors` (syntax highlighting) blocks.
3. Reload VS Code (`Ctrl/Cmd+Shift+P` → **Developer: Reload Window**) to see
   the changes if the theme is already selected.

## Palettes

Each theme is built on its own palette: colors were hand-picked for readable
syntax highlighting and a comfortable UI.

| Theme | Editor background | Foreground | Accent |
| --- | --- | --- | --- |
| Azure Dawn | `#E8EEF7` | `#1A2840` | `#2563EB` |
| Lilac Bloom | `#F2EDF9` | `#2A1B47` | `#7C3AED` |
| Midnight Lavender | `#241F44` | `#F5F0FF` | `#D4A8FF` |

Full color tables — in [CHANGELOG.md](https://github.com/QuadDarv1ne/lavender-shades/blob/main/CHANGELOG.md).

## Support the author

If you find this project useful, you can support the author. The themes are
free, and any support helps the Maestro7IT programming school grow:

- SBP transfer by phone number: **+7 915 048-02-49** (Dupley Maxim, T-Bank);
- or a transfer to a T-Bank card by phone number via the bank's app.

![SBP QR code for a phone-number transfer](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/support-sbp-qr.png)

<details>
<summary>🏦 Bank transfer details</summary>

| Field | Value |
| --- | --- |
| **Recipient** | Dupley Maxim Igorevich |
| **Bank** | AO "TBank" (T-Bank, Russia) |
| **Account** | `40817810500019082167` |
| **BIC (BIK)** | `044525974` |

**Payment purpose:** Transfer under agreement No. 5225664399, Dupley Maxim
Igorevich. Not subject to VAT.

</details>

Thanks to everyone who supports the Maestro7IT programming school!

## License

MIT — see [LICENSE](https://github.com/QuadDarv1ne/lavender-shades/blob/main/LICENSE).

Copyright (c) 2026 Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7).

## Contacts

- School website: [school-maestro7it.ru](https://school-maestro7it.ru/)
- Author email: maksimqwe42@mail.ru
- GitHub: [github.com/QuadDarv1ne](https://github.com/QuadDarv1ne)
- VK: [vk.com/maestro7it](https://vk.com/maestro7it)
- VK Video: [live.vkvideo.ru/quadd4rv1n7](https://live.vkvideo.ru/quadd4rv1n7)
- Rutube: [rutube.ru/channel/83050882](https://rutube.ru/channel/83050882/)
- ORCID: [orcid.org/0009-0007-7605-539X](https://orcid.org/0009-0007-7605-539X)
- Stepik: [stepik.org/users/150943726/teach](https://stepik.org/users/150943726/teach)
- Chess: [worldchess.com/profile/1094367](https://worldchess.com/profile/1094367)
