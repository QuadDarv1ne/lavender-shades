# CI / GitHub Actions

## Нормальный пайплайн

На каждый push в `main` и на pull request запускается [`.github/workflows/ci.yml`](../.github/workflows/ci.yml):

1. `npm ci` → `npm test` → `npm run validate`
2. `npm run report:similarity`
3. Smoke-test генератора превью
4. `npm run build:variants` → `npm run verify:vsix`
5. Артефакты: оба `.vsix` (7 дней)

Релиз по тегу `v*`: [`.github/workflows/release.yml`](../.github/workflows/release.yml).

Ручной запуск CI: **Actions → CI → Run workflow** (нужен `workflow_dispatch` в ветке).

## Симптом: `runner_id: 0`, шаги пустые

Это блокировка или квота **GitHub-hosted runners** на стороне аккаунта, а не
ошибка в репозитории.

Что сделать:

1. [GitHub → Settings → Actions → General](https://github.com/settings/actions)
   — разрешить Actions для репозитория.
2. Проверить Billing / лимиты минут (для приватных репо).
3. Локально повторить CI:  
   `npm ci && npm test && npm run validate && npm run build:variants && npm run verify:vsix`
4. После восстановления раннеров — любой push в `main` или Run workflow.

## Open VSX

Отдельная публикация: [open-vsx.md](open-vsx.md), workflow
`.github/workflows/open-vsx-publish.yml` (только вручную, нужен `OVSX_PAT`).