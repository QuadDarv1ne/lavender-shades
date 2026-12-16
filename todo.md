# Lavender Shades — план улучшений

Идеи для развития проекта после аудита репозитория (декабрь 2026).  
Приоритет: **P0** — срочно / блокеры, **P1** — высокая ценность, **P2** — желательно, **P3** — исследование.

---

## Инфраструктура и CI

- [ ] **P0** Разобраться с GitHub Actions: раннеры с `runner_id: 0` (блокировка аккаунта). После восстановления — убедиться, что push в `main` и тег `v*` проходят `ci.yml` / `release.yml`.
- [x] **P1** В шаге «Verify packaged variants» проверять не только количество `.vsix`, но и ожидаемые имена файлов (`lavender-shades-themes-*`, `lavender-shades-pro-*`) и версию из `package.json`.
- [x] **P1** Добавить в CI распаковку VSIX (`vsce ls` или `unzip -l`) и smoke-check: внутри есть `package.json`, все 25 путей из `contributes.themes`, нет лишних `scripts/`.
- [x] **P2** `package-lock.json` + закрепление версии `@vscode/vsce` в `devDependencies` для воспроизводимых сборок (сейчас `npx --yes` тянет последний vsce).
- [x] **P2** Dependabot / Renovate для `actions/checkout`, `setup-node`, `softprops/action-gh-release` — `.github/dependabot.yml`.
- [ ] **P2** Workflow «Release»: `generate_release_notes: true` или шаблон notes со ссылкой на CHANGELOG и таблицей палитры.
- [ ] **P3** Публикация артефактов CI в Open VSX (отдельный job с OIDC), чтобы Cursor/VSCodium получали обновления без ручной заливки.

---

## Репозиторий и гигиена

- [x] **P1** Убрать или оформить «сиротские» артефакты: `preview/lavender-shades-poster.png` (allowlist в валидаторе); папка `.tilda_tmp/` — исключена из VSIX (из git-истории ещё можно вычистить отдельно).
- [ ] **P1** Не коммитить собранные `.vsix` в `main` (они в `.gitignore`, но файлы лежат в рабочей копии — достаточно Releases + CI artifacts).
- [x] **P2** Добавить `CONTRIBUTING.md` (уже упомянут в `.vscodeignore`, файла нет): как править тему, `validate` / `polish`, как генерировать превью на Windows.
- [x] **P2** Шаблоны GitHub Issues (баг темы / запрос палитры / контраст) и минимальный `CODE_OF_CONDUCT.md` (CoC — ещё нет).
- [x] **P2** Закоммитить рекомендуемый `.vscode/extensions.json` + `launch.json` для F5 «Extension Development Host» (сейчас `.vscode/` в `.gitignore` — вынести только безличные шаблоны в репо или документировать в CONTRIBUTING).
- [ ] **P3** Pre-commit hook (husky или простой `npm run validate` в `.githooks`) — по желанию автора.

---

## Темы и UX в редакторе

- [x] **P1** Актуализировать цвета под chat / inline chat / ghost text (`npm run apply:extras`); остаётся: `testing.*`, расширенные ключи Copilot — свериться с [Theme Color reference](https://code.visualstudio.com/api/references/theme-color).
- [x] **P1** Курсор терминала: `npm run harmonize:terminal-cursor` (13 тем с шаблонным `#FFD477` → `terminal.ansiYellow`); полный аудит `terminal.ansi*` — отдельно.
- [x] **P2** `editorBracketPairGuide.*` — `npm run apply:brackets`; `editorUnicodeHighlight.*` — ещё нет.
- [ ] **P2** Diff / merge: проверить контраст вставок/удалений на всех 25 фонах (ключи есть, валидатор пар не покрывает).
- [ ] **P2** Опциональные **high contrast** варианты (2–3 флагманских тёмных) — отдельные JSON с `uiTheme: hc-black` / усиленными парами.
- [ ] **P3** Четвёртая светлая тема или «Amethyst Noon» в том же семействе, если есть спрос.
- [ ] **P3** Тема только для терминала не нужна (это color theme), но можно документировать рекомендуемые `workbench.colorCustomizations` для любимых сочетаний.

---

## Качество, валидация и автоматизация

- [ ] **P1** Расширить `validate-themes.js`: контраст **semantic** токенов не только к `editor.background`, но и к типичным подложкам (например `method` на `editor.selectionBackground`), где это критично.
- [x] **P1** Верхняя граница контраста (как в `polish`): в `validate` предупреждение, если токен или UI-текст > 13:1 на тёмных темах — ловить регрессии до релиза.
- [ ] **P2** Скрипт сравнения тем: список ключей `colors`, которые отличаются меньше чем на N% между «похожими» Sapphire-* / Nebula-* — ловить случайный дрейф копипасты.
- [ ] **P2** Вынести общий каркас темы (базовый `tokenColors` + общие UI-ключи) в `themes/_base.json` или JS-генератор; 25×~1600 строк сложно синхронизировать вручную. Миграция поэтапно: сначала shared scopes, потом colors.
- [ ] **P2** Портировать `generate-previews.ps1` на Node + `@napi-rs/canvas` или `sharp`, чтобы `npm run previews` работал в CI на `ubuntu-latest` после каждого изменения тем.
- [ ] **P2** Аналогично: `generate-banner.ps1`, `generate-icon.ps1`, `generate-social-preview.ps1` — кроссплатформенный вариант или CI-only job на `windows-latest`.
- [ ] **P3** Визуальный regression: эталонные PNG + pixel diff с допуском (опционально, тяжёлый maintenance).

---

## Документация и продукт

- [x] **P1** В README: короткий раздел «Рекомендуемые настройки» — semantic highlighting, bracket colorization (ligatures — по желанию в FAQ).
- [ ] **P1** Marketplace: галерея скриншотов (до 5 на расширение) — подобрать 5 разных семейств (лаванда, sapphire, amber, emerald, light).
- [ ] **P2** Страница «выбор темы» — таблица с тегами (#city-night, #warm, #high-saturation) и ссылками на превью; можно статический `docs/theme-picker.md` или GitHub Pages.
- [ ] **P2** CHANGELOG: секция `[Unreleased]` заполнять при каждом PR; релизный чеклист (версия, превью, validate, tag, оба VSIX, оба Marketplace).
- [ ] **P2** README.en.md — синхронизация с ru при каждом изменении списка тем (уже проверяется валидатором — не забывать про английский текст в таблицах).
- [ ] **P3** Видео / Rutube-коротыш: как установить VSIX и переключить тему — ссылка из README.

---

## Распространение и сообщество

- [x] **P1** Единый чеклист публикации для **двух** Marketplace-листингов (`maestro7it` / `QuadDarv1ne`): `docs/release-checklist.md`.
- [ ] **P2** Issue «Roadmap» в GitHub со ссылкой на этот `todo.md` и голосованием за следующую палитру.
- [ ] **P2** Принять 1–2 внешних PR с палитрой по шаблону (цвета-референс + имя + preview) — описать процесс в CONTRIBUTING.
- [ ] **P3** Отдельное расширение **Product Icon Theme** в стиле Lavender Shades (другая категория Marketplace) — только если есть дизайн-ресурс.

---

## Тестирование вручную (чеклист перед релизом)

- [ ] TypeScript / TSX с semantic highlighting
- [ ] Python, JSON, Markdown, YAML
- [ ] Git decorations (modified / deleted / untracked / ignored)
- [ ] Search highlights и selection в sidebar list
- [ ] Integrated terminal (16 ANSI colors)
- [ ] Diff editor и merge conflict
- [ ] Light themes при ярком освещении (длительное чтение)

---

## Быстрые победы (можно сделать за один вечер)

1. ~~Исправить предупреждение валидатора про `lavender-shades-poster.png`~~ — сделано.
2. ~~Ужесточить CI-проверку имён VSIX~~ — `npm run verify:vsix`.
3. ~~Добавить `CONTRIBUTING.md`~~ — сделано.
4. ~~Chat / inline chat ключи~~ — `apply-workbench-extras.js`, применено ко всем темам.

---

*Файл создан для внутреннего планирования; пункты можно переносить в GitHub Issues и отмечать по мере выполнения.*