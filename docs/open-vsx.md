# Open VSX (Cursor / VSCodium)

Расширение публикуется в Visual Studio Marketplace (`maestro7it` /
`QuadDarv1ne`). Для **Open VSX** ([open-vsx.org](https://open-vsx.org)) нужна
отдельная публикация тем же `.vsix`.

## Ручная публикация

1. Соберите пакет: `npm ci && npm run build:variants`
2. Выберите `lavender-shades-themes-<version>.vsix` (или Pro-вариант).
3. Войдите на [open-vsx.org](https://open-vsx.org) под аккаунтом издателя.
4. **Publish** → загрузите `.vsix` и подтвердите версию.

Повторите для второго namespace, если нужен и `lavender-shades-pro`.

## GitHub Actions

Workflow **Publish Open VSX** (`.github/workflows/open-vsx-publish.yml`):

1. Repository secret **`OVSX_PAT`** — [personal access token](https://open-vsx.org) с правом publish.
2. Actions → **Publish Open VSX** → Run workflow → выбрать пакет.

Сборка проходит `validate`, `build:variants` и `verify:vsix` перед `ovsx publish`.

## Cursor

Cursor может устанавливать расширения с Open VSX или VSIX. Пользователям без
Marketplace достаточно VSIX с [GitHub Releases](https://github.com/QuadDarv1ne/lavender-shades/releases).