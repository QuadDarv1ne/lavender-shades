# Shared theme structure

Color themes are full VS Code JSON files (`themes/*-color-theme.json`). This
folder holds **non-palette** metadata so all themes stay in sync.

## `token-colors.structure.json`

- **143** `tokenColors` entries: `name`, `scope`, and non-color `settings`
  (for example `fontStyle`) — no `foreground` / `background`.
- Source of truth for scope coverage across all 28 palettes.
- Regenerate after intentional grammar changes:

  ```bash
  npm run extract:token-structure
  ```

- Check drift:

  ```bash
  npm run report:token-drift
  npm run validate
  ```

- Normalize entry order to match the structure (when scopes already match):

  ```bash
  node scripts/report-token-colors-drift.js --fix-order
  ```

## `workbench-color-keys.json`

Sorted list of **334** `colors` keys present across all themes after
`npm run apply:workbench-keys`. Use `npm run report:similarity -- --key-drift`
to find gaps before updating this file.

Palette colors stay in each theme file. A future step may merge this structure
with per-theme color maps in a generator; migration is intentionally gradual.