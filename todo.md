# Lavender Shades — план улучшений

Идеи для развития проекта (декабрь 2026).  
Приоритет: **P0** — срочно / блокеры, **P1** — высокая ценность, **P2** — желательно, **P3** — исследование.

**Текущее состояние (main):**

- Версия в манифесте: **1.0.1** (вся доработка декабря 2026 — один номер; тег **`v1.0.1`** на GitHub).
- **28** color themes + **3** high contrast (Midnight Lavender / Sapphire Night / Azure Dawn HC).
- Product icon theme *Lavender Shades Icons* в VSIX (`icon-themes/`).
- Валидатор: `type: hc`, shared `tokenColors` (143 scope), **334** workbench-ключей, `npm run verify:vsix`.
- Макеты `preview/*.png`, `icon.png`, баннер — **авторские**; по умолчанию `npm run banner` / `icon` / `previews` → **PowerShell**; Node-генераторы только с **`--force`** (см. CONTRIBUTING).

**Следующий фокус:**

1. Ручной smoke-тест + публикация **1.0.1** (GitHub Release, Marketplace).
2. HC: semantic на selection (hc-light), тесты для тёмных HC, авторские превью `*-hc.png`.
3. Генератор тем (P2b) и опционально Open VSX / новая светлая палитра.

---

## Инфраструктура и CI

- [x] **P0** Разобраться с GitHub Actions: раннеры с `runner_id: 0` — см. `docs/ci-troubleshooting.md`, `workflow_dispatch` в CI.
- [ ] **P0** После восстановления раннеров — прогнать CI/Release workflow вручную и убедиться, что артефакты **1.0.1** собираются.
- [x] **P1** В шаге «Verify packaged variants» проверять имена VSIX (`lavender-shades-themes-*`, `lavender-shades-pro-*`) и версию из `package.json` — `npm run verify:vsix`.
- [x] **P1** Smoke-check VSIX: `package.json`, все пути из `contributes.themes` (**28**), без `scripts/` в пакете.
- [x] **P2** `package-lock.json` + закрепление `@vscode/vsce` в `devDependencies`.
- [x] **P2** Dependabot — `.github/dependabot.yml`.
- [x] **P2** Workflow «Release»: `generate_release_notes: true`.
- [x] **P3** Open VSX — `docs/open-vsx.md` + `open-vsx-publish.yml` (ручной запуск).
- [ ] **P3** Фактическая загрузка на Open VSX — настроить `OVSX_PAT` и прогнать workflow.

---

## Репозиторий и гигиена

- [x] **P1** «Сиротские» превью: `preview/lavender-shades-poster.png` в allowlist валидатора; `.tilda_tmp/` не в VSIX.
- [ ] **P3** Вычистить `.tilda_tmp/` из git-истории (опционально, отдельный PR).
- [x] **P1** Не коммитить `.vsix` — `.gitignore` + `npm run clean:artifacts`.
- [x] **P2** `CONTRIBUTING.md`, issue templates, `CODE_OF_CONDUCT.md`.
- [x] **P2** `.vscode/extensions.json` + `launch.json` для F5 Extension Development Host.
- [x] **P3** Pre-commit hook — `.githooks/pre-commit`.
- [x] **P2** Политика авторских ассетов: восстановлены превью/баннер/иконка; Node не затирает PNG без `--force`; CHANGELOG/Unreleased.

---

## Темы и UX в редакторе

- [x] **P1** Chat / inline chat / ghost text — `npm run apply:extras` (все темы).
- [ ] **P2** Сверка с [Theme Color reference](https://code.visualstudio.com/api/references/theme-color): новые ключи Copilot / chat (по мере появления в VS Code).
- [x] **P1** Курсор терминала — `npm run harmonize:terminal-cursor`.
- [ ] **P2** Полный аудит **16× `terminal.ansi*`** по темам (не только курсор).
- [x] **P2** Bracket guides — `npm run apply:brackets`; testing / unicode — `npm run apply:testing`.
- [x] **P2** Diff / merge: контраст на `diffEditor.*TextBackground` (≥3:1) в validate.
- [x] **P2** **High contrast**: Midnight Lavender / Sapphire Night / Azure Dawn HC (`type: hc`, `hc-black` / `hc-light`); `npm run generate:hc` (+ polish UI + semantic).
- [x] **P2** Исправление **Azure Dawn HC**: белый текст на белом (boost HC по правильным surface, `editor.inactiveSelectionForeground`, тесты `azure-dawn-hc-contrast.test.js`).
- [ ] **P2** **Azure Dawn HC**: semantic-токены на синем `editor.selectionBackground` (~1.3–1.7:1) — polish под HC-light или правило validate.
- [ ] **P2** Регрессионные тесты контраста для **Midnight Lavender HC** и **Sapphire Night HC** (по аналогии с Azure Dawn).
- [ ] **P3** Четвёртая светлая тема **Amethyst Noon** — по спросу в Issues.
- [x] **P3** `docs/workbench-customizations.md` — точечные `workbench.colorCustomizations`.
- [x] **P3** Product icon theme в составе VSIX — `docs/product-icon-theme.md`.

---

## Качество, валидация и автоматизация

- [x] **P1** Semantic на selection — предупреждения validate + `npm run polish:semantic-selection` (светлые / HC light).
- [x] **P1** Потолок яркости на тёмных темах (>13:1) в validate.
- [x] **P2** `npm run report:similarity` (+ `--key-drift`, `npm run apply:workbench-keys`).
- [x] **P2** Shared **tokenColors**: `themes/_shared/token-colors.structure.json`, `extract:token-structure`, `report:token-drift`, проверка в validate.
- [x] **P2** Shared workbench keys: `workbench-color-keys.json` (**334** ключа).
- [ ] **P2** **Фаза 2b**: генератор/merge палитр вместо 28× полных JSON (~1600+ строк).
- [x] **P2** `polish-ui`: status bar, active list selection; validate `type: hc`.
- [x] **P2** Node: `generate-previews.js` (CI `--dry`), `generate-banner.js`, `generate-icon.js`, `generate-hc-themes.js`.
- [x] **P2** По умолчанию **PS** для banner/icon/previews; Node — `*:node` и `--force`.
- [ ] **P2** Портировать `generate-social-preview.ps1` на Node (низкий приоритет).
- [ ] **P3** Visual regression: эталонные PNG + pixel diff (дорого в поддержке).

---

## Документация и продукт

- [x] **P1** README: рекомендуемые настройки редактора (semantic, brackets).
- [x] **P1** `docs/theme-picker.md`, `docs/manual-smoke-test.md`, `docs/release-checklist.md`.
- [x] **P2** README ru/en: **28** тем, HC, Rutube, product icons, версия **1.0.1**.
- [x] **P2** CHANGELOG **[1.0.1]** — единая секция релиза.
- [x] **P3** Rutube / установка VSIX — в README.

---

## Распространение и релиз 1.0.1

- [x] **P1** Чеклист двух листингов Marketplace — `docs/release-checklist.md`.
- [ ] **P1** **GitHub Release `v1.0.1`**: оба VSIX актуальные; убрать/не использовать страницы релизов **v1.0.2** / **v1.0.3** (теги удалены).
- [ ] **P1** **Visual Studio Marketplace**: залить **1.0.1** на `maestro7it` / `QuadDarv1ne`, changelog, скриншоты при необходимости.
- [ ] **P2** Авторские превью для HC: `preview/midnight-lavender-hc.png`, `sapphire-night-hc.png`, `azure-dawn-hc.png` (сейчас автоген, в отличие от 25 основных макетов).
- [x] **P2** `.github/ROADMAP.md`.
- [x] **P2** Внешние палитры — CONTRIBUTING (PR checklist).

---

## Тестирование вручную (перед Marketplace)

См. [docs/manual-smoke-test.md](docs/manual-smoke-test.md).

- [ ] TypeScript / TSX + semantic highlighting
- [ ] Python, JSON, Markdown, YAML
- [ ] Git decorations (modified / deleted / untracked / ignored)
- [ ] Search highlights и selection в sidebar (**Azure Dawn HC** отдельно)
- [ ] Integrated terminal (16 ANSI colors)
- [ ] Diff editor и merge conflict
- [ ] Light themes + **Azure Dawn HC** при длительном чтении
- [ ] Product Icon Theme → *Lavender Shades Icons*

---

## Быстрые победы

1. ~~`verify:vsix`, CONTRIBUTING, chat keys~~ — сделано.
2. ~~HC темы + иконки + shared structure в **1.0.1**~~ — сделано.
3. ~~Защита авторских PNG от Node без `--force`~~ — сделано.
4. **Открыто:** пройти smoke-тест → Release → Marketplace **1.0.1**.
5. **Открыто:** HC semantic / тесты для двух тёмных HC / авторские `*-hc.png`.

---

## Справка: ключевые npm-команды

| Команда | Назначение |
| --- | --- |
| `npm test` | контраст, HSL, token structure, Azure Dawn HC |
| `npm run validate` | манифест, WCAG, drift, 334 keys |
| `npm run build:variants` | оба VSIX **1.0.1** |
| `npm run generate:hc` | пересборка HC + polish |
| `npm run previews` | авторские макеты (PS) |
| `npm run previews:node -- --force <slug>` | только осознанная перезапись |

---

*Пункты можно переносить в GitHub Issues и отмечать по мере выполнения.*