# Contributing to Lavender Shades

Спасибо за интерес к коллекции тем. Проект — набор JSON-тем и Node-скриптов
проверки; runtime-кода расширения нет.

## Быстрый старт

```bash
git clone https://github.com/QuadDarv1ne/lavender-shades.git
cd lavender-shades
npm ci
npm test
npm run validate
```

Открыть папку в VS Code / Cursor и запустить **Extension: Lavender Shades**
(F5) — откроется окно с установленным расширением из рабочей копии.

## Как изменить тему

1. Отредактируйте `themes/<имя>-color-theme.json` (`colors`, `tokenColors`,
   при необходимости `semanticTokenColors`).
2. **Developer: Reload Window** в окне, где тема уже выбрана.
3. Перед коммитом: `npm run validate` (и при правках контраста —
   `npm run polish:dry` / `npm run polish:ui:dry`).

Новая тема: JSON в `themes/`, запись в `package.json` → `contributes.themes`,
превью `preview/<slug>.png`, строки в `README.md` и `README.en.md` (валидатор
проверяет список).

## Скрипты

| Команда | Назначение |
| --- | --- |
| `npm test` | контраст и HSL |
| `npm run validate` | манифест, hex, WCAG, превью, README |
| `npm run apply:extras` | добавить ключи chat / inline chat / ghost text, если их ещё нет |
| `npm run apply:brackets` | bracket pair colorization / guides из ANSI-палитры |
| `npm run harmonize:terminal-cursor` | заменить шаблонный `#FFD477` курсор терминала на акцент темы |
| `npm run apply:testing` | цвета Test Explorer и unicode-highlight |
| `npm run report:similarity` | темы с одинаковым `editor.background` |
| `npm run polish` / `polish:ui` | автоподстройка читаемости токенов и workbench |
| `npm run build:variants` | оба `.vsix` для Marketplace |
| `npm run verify:vsix` | проверка имён и содержимого пакетов |
| `npm run previews` | PNG-макеты 1600×900 (Node + sharp, все платформы) |
| `npm run previews:ps` | то же через PowerShell (Windows, System.Drawing) |

## Pull request

- Одна логическая цель на PR (одна тема, полировка UI, инфраструктура).
- Не коммитьте `.vsix` и `node_modules/`.
- Опишите, какую тему проверяли глазами (редактор, терминал, git, diff).

## Предложить палитру

Issue с референсом (hex или скрин), желаемым именем и типом (light/dark).
Автор решит, входит ли палитра в коллекцию Lavender Shades.

## Релиз

Чеклист перед тегом `v*`: [docs/release-checklist.md](docs/release-checklist.md).

Поведение в сообществе: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Лицензия

Вклад принимается на условиях [MIT](LICENSE) — как и сам проект.