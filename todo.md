# Lavender Shades — план улучшений

Идеи для развития проекта после аудита репозитория (декабрь 2026).  
Приоритет: **P0** — срочно / блокеры, **P1** — высокая ценность, **P2** — желательно, **P3** — исследование.

---

## Инфраструктура и CI

- [x] **P0** Разобраться с GitHub Actions: раннеры с `runner_id: 0` — см. `docs/ci-troubleshooting.md`, `workflow_dispatch` в CI; после восстановления раннеров — прогнать workflow вручную.
- [x] **P1** В шаге «Verify packaged variants» проверять не только количество `.vsix`, но и ожидаемые имена файлов (`lavender-shades-themes-*`, `lavender-shades-pro-*`) и версию из `package.json`.
- [x] **P1** Добавить в CI распаковку VSIX (`vsce ls` или `unzip -l`) и smoke-check: внутри есть `package.json`, все 25 путей из `contributes.themes`, нет лишних `scripts/`.
- [x] **P2** `package-lock.json` + закрепление версии `@vscode/vsce` в `devDependencies` для воспроизводимых сборок (сейчас `npx --yes` тянет последний vsce).
- [x] **P2** Dependabot / Renovate для `actions/checkout`, `setup-node`, `softprops/action-gh-release` — `.github/dependabot.yml`.
- [x] **P2** Workflow «Release»: `generate_release_notes: true` (доп. ссылка на CHANGELOG вручную в описании релиза при желании).
- [x] **P3** Публикация Open VSX — `docs/open-vsx.md` + workflow `open-vsx-publish.yml` (ручной запуск, `OVSX_PAT`).

---

## Репозиторий и гигиена

- [x] **P1** Убрать или оформить «сиротские» артефакты: `preview/lavender-shades-poster.png` (allowlist в валидаторе); папка `.tilda_tmp/` — исключена из VSIX (из git-истории ещё можно вычистить отдельно).
- [x] **P1** Не коммитить `.vsix` — `.gitignore` + `npm run clean:artifacts` (CONTRIBUTING).
- [x] **P2** Добавить `CONTRIBUTING.md` (уже упомянут в `.vscodeignore`, файла нет): как править тему, `validate` / `polish`, как генерировать превью на Windows.
- [x] **P2** Шаблоны GitHub Issues (баг темы / запрос палитры / контраст) и `CODE_OF_CONDUCT.md`.
- [x] **P2** Закоммитить рекомендуемый `.vscode/extensions.json` + `launch.json` для F5 «Extension Development Host» (сейчас `.vscode/` в `.gitignore` — вынести только безличные шаблоны в репо или документировать в CONTRIBUTING).
- [x] **P3** Pre-commit hook — `.githooks/pre-commit` (опционально через `core.hooksPath`).

---

## Темы и UX в редакторе

- [x] **P1** Актуализировать цвета под chat / inline chat / ghost text (`npm run apply:extras`); остаётся: `testing.*`, расширенные ключи Copilot — свериться с [Theme Color reference](https://code.visualstudio.com/api/references/theme-color).
- [x] **P1** Курсор терминала: `npm run harmonize:terminal-cursor` (13 тем с шаблонным `#FFD477` → `terminal.ansiYellow`); полный аудит `terminal.ansi*` — отдельно.
- [x] **P2** `editorBracketPairGuide.*` — `npm run apply:brackets`; `editorUnicodeHighlight.*` + `testing.*` — `npm run apply:testing`.
- [x] **P2** Diff / merge: валидатор проверяет эффективный контраст текста на `diffEditor.*TextBackground` (≥3:1).
- [x] **P2** Опциональные **high contrast** варианты (2–3 флагманских тёмных) — отдельные JSON с `uiTheme: hc-black` / усиленными парами.
- [ ] **P3** Четвёртая светлая тема или «Amethyst Noon» в том же семействе, если есть спрос.
- [x] **P3** Тема только для терминала не нужна (это color theme), но можно документировать рекомендуемые `workbench.colorCustomizations` для любимых сочетаний — `docs/workbench-customizations.md`.

---

## Качество, валидация и автоматизация

- [x] **P1** Semantic на `editor.selectionBackground` — предупреждения в validate (светлые Lilac/Quiet — доработать polish при необходимости).
- [x] **P1** Верхняя граница контраста (как в `polish`): в `validate` предупреждение, если токен или UI-текст > 13:1 на тёмных темах — ловить регрессии до релиза.
- [x] **P2** Скрипт сравнения тем: `npm run report:similarity` (дубликаты `editor.background`; расширенный diff ключей — позже).
- [x] **P2** Общий каркас `tokenColors` — фаза 1: `themes/_shared/token-colors.structure.json`, drift + validate (см. `themes/_shared/README.md`).
- [x] **P2** Фаза 2a: единый набор workbench `colors` (334 ключа), `apply:workbench-keys`, `workbench-color-keys.json`.
- [ ] **P2** Фаза 2b: генератор/merge палитр вместо 28× полных JSON.
- [x] **P2** Портировать `generate-previews.ps1` на Node + `sharp` — `generate-previews.js`, CI smoke `--dry`.
- [x] **P2** Аналогично: `generate-banner.ps1`, `generate-icon.ps1`, `generate-social-preview.ps1` — кроссплатформенный вариант или CI-only job на `windows-latest` (banner/icon на Node; social preview — PS).
- [ ] **P3** Визуальный regression: эталонные PNG + pixel diff с допуском (опционально, тяжёлый maintenance).

---

## Документация и продукт

- [x] **P1** В README: короткий раздел «Рекомендуемые настройки» — semantic highlighting, bracket colorization (ligatures — по желанию в FAQ).
- [x] **P1** Marketplace: рекомендации для 5 скриншотов — `docs/theme-picker.md` (заливка в Marketplace вручную).
- [x] **P2** Страница «выбор темы» — `docs/theme-picker.md`.
- [x] **P2** CHANGELOG + релиз **1.0.1** (единый номер для всей доработки декабря 2026); политика в CONTRIBUTING.
- [x] **P2** README.en.md — синхронизация с ru при каждом изменении списка тем (валидатор: имена + preview; тексты таблиц — вручную).
- [x] **P3** Видео / Rutube-коротыш: как установить VSIX и переключить тему — ссылка из README.

---

## Распространение и сообщество

- [x] **P1** Единый чеклист публикации для **двух** Marketplace-листингов (`maestro7it` / `QuadDarv1ne`): `docs/release-checklist.md`.
- [x] **P2** Roadmap — `.github/ROADMAP.md` (+ `todo.md`).
- [x] **P2** Внешние палитры — раздел в CONTRIBUTING (PR checklist).
- [x] **P3** Отдельное расширение **Product Icon Theme** в стиле Lavender Shades (другая категория Marketplace) — только если есть дизайн-ресурс (в составе основного VSIX).

---

## Тестирование вручную (чеклист перед релизом)

См. [docs/manual-smoke-test.md](docs/manual-smoke-test.md) — отмечать при релизе.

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