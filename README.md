# Lavender Shades

[![License: MIT](https://img.shields.io/badge/License-MIT-7C3AED.svg)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/LICENSE)
[![VS Code Theme](https://img.shields.io/badge/VS%20Code-Theme-2563EB.svg)](https://code.visualstudio.com)
[![Version](https://img.shields.io/badge/version-1.0.0-D4A8FF.svg)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/CHANGELOG.md)
[![CI](https://github.com/QuadDarv1ne/lavender-shades/actions/workflows/ci.yml/badge.svg)](https://github.com/QuadDarv1ne/lavender-shades/actions/workflows/ci.yml)
[![Documentation EN](https://img.shields.io/badge/docs-English-blue)](https://github.com/QuadDarv1ne/lavender-shades/blob/main/README.en.md)

**Трио тем оформления для VS Code: Azure Dawn (светло-голубая), Lilac Bloom
(светло-фиолетовая) и Midnight Lavender (тёмно-фиолетовая).**

Темы образуют дугу "от рассвета к полуночи": утренняя заря, цветение сирени,
лавандовая полночь.

| Azure Dawn | Lilac Bloom | Midnight Lavender |
| :---: | :---: | :---: |
| ![Azure Dawn](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/azure-dawn.png) | ![Lilac Bloom](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/lilac-bloom.png) | ![Midnight Lavender](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/midnight-lavender.png) |

**Автор:** Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7)

**Почта:** maksimqwe42@mail.ru

**Версия:** 1.0.0

> 🇬🇧 English documentation: [README.en.md](https://github.com/QuadDarv1ne/lavender-shades/blob/main/README.en.md)

---

## Темы

| Тема | Тип | Фон редактора | Акцент | Описание |
| --- | --- | --- | --- | --- |
| **Azure Dawn** | светлая | `#E8EEF7` | `#2563EB` | Светлые сине-серые фоны с синими акцентами. Как раннее утреннее небо. |
| **Lilac Bloom** | светлая | `#F2EDF9` | `#7C3AED` | Светлые лавандовые фоны с мягкими фиолетовыми акцентами. Как сирень в полном цвету. |
| **Midnight Lavender** | тёмная | `#241F44` | `#D4A8FF` | Тёмные фиолетовые фоны с пастельными акцентами. Как лавандовое поле в полночь. |

## Установка

### Вариант A — установка VSIX (самый быстрый)

1. Скачайте последний `lavender-shades-*.vsix` со страницы
   [Releases](https://github.com/QuadDarv1ne/lavender-shades/releases).
2. Откройте VS Code.
3. Палитра команд (`Ctrl/Cmd+Shift+P`) → **Extensions: Install from VSIX...**
4. Выберите скачанный файл `.vsix`.
5. Перезапустите VS Code.
6. Палитра команд → **Preferences: Color Theme** → выберите
   `Azure Dawn`, `Lilac Bloom` или `Midnight Lavender`.

### Вариант B — сборка из исходников

```bash
git clone https://github.com/QuadDarv1ne/lavender-shades.git
cd lavender-shades
npx @vscode/vsce package     # создаст lavender-shades-1.0.0.vsix
```

Затем установите полученный `.vsix`, как в варианте A.

### Вариант C — ручная установка (без инструментов сборки)

1. Скопируйте `themes/*.json` в `~/.vscode/extensions/lavender-shades/themes/`.
2. Скопируйте `package.json` в `~/.vscode/extensions/lavender-shades/`.
3. Перезапустите VS Code.
4. Палитра команд → **Preferences: Color Theme** → выберите одну из трёх тем.

## Структура репозитория

```
lavender-shades/
├── .gitignore                              # исключения git
├── .vscodeignore                           # исключения при упаковке VSIX
├── CHANGELOG.md                            # история изменений и таблицы палитры
├── LICENSE                                 # лицензия MIT
├── icon.png                                # иконка расширения для Marketplace
├── package.json                            # манифест расширения: регистрация трёх тем
├── preview/                                # превью-скриншоты тем
│   ├── azure-dawn.png
│   ├── lilac-bloom.png
│   ├── midnight-lavender.png
│   └── support-sbp-qr.png                  # QR-код СБП для поддержки автора
└── themes/                                 # JSON-файлы тем
    ├── azure-dawn-color-theme.json         # светлая: сине-серая утренняя заря
    ├── lilac-bloom-color-theme.json        # светлая: цветущая лаванда
    └── midnight-lavender-color-theme.json  # тёмная: лавандовая полночь
```

## Разработка

Каждая тема — самостоятельный JSON-файл в каталоге `themes/`. Чтобы изменить
тему:

1. Откройте соответствующий `themes/<имя>-color-theme.json`.
2. Отредактируйте блоки `colors` (оформление интерфейса) или `tokenColors`
   (подсветка синтаксиса).
3. Если тема уже выбрана, перезагрузите окно VS Code (`Ctrl/Cmd+Shift+P` →
   **Developer: Reload Window**), чтобы увидеть изменения.

## Палитры

Каждая тема построена на собственной палитре: цвета подбирались вручную для
читаемости подсветки синтаксиса и комфорта оформления интерфейса.

| Тема | Фон редактора | Основной текст | Акцент |
| --- | --- | --- | --- |
| Azure Dawn | `#E8EEF7` | `#1A2840` | `#2563EB` |
| Lilac Bloom | `#F2EDF9` | `#2A1B47` | `#7C3AED` |
| Midnight Lavender | `#241F44` | `#F5F0FF` | `#D4A8FF` |

Полные таблицы цветов — в [CHANGELOG.md](https://github.com/QuadDarv1ne/lavender-shades/blob/main/CHANGELOG.md).

## Поддержать автора

Если проект оказался полезным, вы можете поддержать автора. Темы
распространяются бесплатно, а любая поддержка помогает развивать школу
программирования Maestro7IT:

- перевод по СБП по номеру телефона: **+7 915 048-02-49** (Дуплей Максим,
  Т-Банк);
- переводом на карту Т-Банка по номеру телефона через приложение банка.

![QR-код СБП для перевода по номеру телефона](https://raw.githubusercontent.com/QuadDarv1ne/lavender-shades/main/preview/support-sbp-qr.png)

<details>
<summary>🏦 Реквизиты для банковского перевода</summary>

| Реквизит | Значение |
| --- | --- |
| **Получатель** | Дуплей Максим Игоревич |
| **Банк** | АО "ТБанк" |
| **Счёт получателя** | `40817810500019082167` |
| **БИК** | `044525974` |

**Назначение платежа:** Перевод средств по договору №5225664399 Дуплей Максим
Игоревич. НДС не облагается.

</details>

Спасибо каждому, кто помогает школе программирования Maestro7IT!

## Лицензия

MIT — см. [LICENSE](https://github.com/QuadDarv1ne/lavender-shades/blob/main/LICENSE).

Copyright (c) 2026 Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7).

## Контакты

- Сайт школы: [school-maestro7it.ru](https://school-maestro7it.ru/)
- Почта автора: maksimqwe42@mail.ru
- GitHub: [github.com/QuadDarv1ne](https://github.com/QuadDarv1ne)
- VK: [vk.com/maestro7it](https://vk.com/maestro7it)
- VK Video: [live.vkvideo.ru/quadd4rv1n7](https://live.vkvideo.ru/quadd4rv1n7)
- Rutube: [rutube.ru/channel/83050882](https://rutube.ru/channel/83050882/)
- ORCID: [orcid.org/0009-0007-7605-539X](https://orcid.org/0009-0007-7605-539X)
- Stepik: [stepik.org/users/150943726/teach](https://stepik.org/users/150943726/teach)
- Chess: [worldchess.com/profile/1094367](https://worldchess.com/profile/1094367)
