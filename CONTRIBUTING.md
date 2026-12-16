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
| `npm run apply:workbench-keys` | добавить отсутствующие ключи `colors` по палитре темы |
| `npm run report:similarity` | темы с одинаковым `editor.background` |
| `npm run report:token-drift` | расхождение `tokenColors` с `themes/_shared/` |
| `npm run extract:token-structure` | пересобрать shared structure после смены грамматик |
| `npm run polish` / `polish:ui` | автоподстройка читаемости токенов и workbench |
| `npm run polish:semantic-selection` | semantic-токены на selection (светлые / HC light) |
| `npm run generate:hc` | пересборка HC-тем + `polish:ui` + semantic |
| `npm run banner` / `icon` | баннер и `icon.png` (PowerShell; `*:node` + `--force` — осторожно) |
| `npm run build:variants` | оба `.vsix` для Marketplace |
| `npm run verify:vsix` | проверка имён и содержимого пакетов |
| `npm run previews` | PNG-макеты 1600×900 (PowerShell — **авторские** макеты в репо) |
| `npm run previews:node` | то же через Node + sharp (CI `--dry`; перезапись только с `--force`) |
| `npm run previews:ps` | alias PowerShell |

## Pull request

- Одна логическая цель на PR (одна тема, полировка UI, инфраструктура).
- Не коммитьте `.vsix` и `node_modules/` (`npm run clean:artifacts` удалит локальные VSIX).
- Опишите, какую тему проверяли глазами — см. [docs/manual-smoke-test.md](docs/manual-smoke-test.md).
- Обновите **`CHANGELOG.md`** (секция `[Unreleased]`) и оба README, если меняется список тем или публичное API скриптов.

### Внешняя палитра (PR)

1. Issue или согласование имени и типа (light/dark).
2. `themes/<slug>-color-theme.json` + регистрация в `package.json`.
3. `npm run previews` → `preview/<slug>.png`, строки в README ru/en.
4. `npm test && npm run validate` в описании PR.

## Предложить палитру

Issue с референсом (hex или скрин), желаемым именем и типом (light/dark).
Автор решит, входит ли палитра в коллекцию Lavender Shades.

Дорожная карта: [.github/ROADMAP.md](.github/ROADMAP.md) и [`todo.md`](todo.md).

## Git hooks (опционально)

```bash
git config core.hooksPath .githooks
```

Перед коммитом запустятся `npm test` и `npm run validate`.

## Релиз

Чеклист перед тегом `v*`: [docs/release-checklist.md](docs/release-checklist.md).

CI не проходит: [docs/ci-troubleshooting.md](docs/ci-troubleshooting.md).

Поведение в сообществе: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Лицензия

Вклад принимается на условиях [MIT](LICENSE) — как и сам проект.