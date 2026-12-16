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

## Автоматизация (будущее)

CI-job с [eclipse/openvsx](https://github.com/EclipseFdn/open-vsx.org) CLI и
секретами:

- `OVSX_PAT` — personal access token Open VSX
- `OVSX_NAMESPACE` — `maestro7it` или `QuadDarv1ne`

Публиковать только после успешного `npm run verify:vsix` на релизном артефакте.

## Cursor

Cursor может устанавливать расширения с Open VSX или VSIX. Пользователям без
Marketplace достаточно VSIX с [GitHub Releases](https://github.com/QuadDarv1ne/lavender-shades/releases).