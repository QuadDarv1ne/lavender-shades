# Release checklist (1.0.x)

Используйте перед тегом `v*` и публикацией на Marketplace.

## Версия

- [ ] Обновить `version` в `package.json`
- [ ] Заполнить `CHANGELOG.md` (`[Unreleased]` → новая секция с датой)

## Качество

- [ ] `npm ci`
- [ ] `npm test`
- [ ] `npm run validate` (0 errors; warnings разобраны)
- [ ] `npm run build:variants`
- [ ] `npm run verify:vsix` (оба файла, ~1.8 MB, 28 color themes + product icons, без `todo.md` / `.tilda_tmp`)

## Превью (если менялись цвета)

- [ ] `npm run previews` (или `node scripts/generate-previews.js <slug>`) для затронутых тем
- [ ] README ru/en: таблицы и скриншоты при новой теме

## GitHub

- [ ] Push в `main`
- [ ] Тег `vX.Y.Z` → workflow **Release** прикрепит оба `.vsix`
- [ ] Проверить артефакты на странице Release

## Open VSX (опционально)

- [ ] См. [docs/open-vsx.md](open-vsx.md) — загрузка `.vsix` для Cursor/VSCodium

## Visual Studio Marketplace (два листинга)

- [ ] **maestro7it** → `lavender-shades-themes`
- [ ] **QuadDarv1ne** → `lavender-shades-pro`
- [ ] Одинаковый набор файлов, changelog из `CHANGELOG.md`
- [ ] При необходимости обновить gallery screenshots (до 5)

## Smoke test

См. [docs/manual-smoke-test.md](manual-smoke-test.md).

- [ ] Установить VSIX → **Preferences: Color Theme** → 2–3 темы + одна HC
- [ ] **Preferences: Product Icon Theme** → *Lavender Shades Icons*
- [ ] Редактор, терминал (ANSI), git decorations, чат / Copilot UI