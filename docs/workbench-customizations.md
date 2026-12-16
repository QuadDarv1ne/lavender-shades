# Workbench color customizations

Color themes in Lavender Shades already tune editor, sidebar, terminal ANSI, and
chat UI. If you want a small tweak without editing the JSON themes, use
`workbench.colorCustomizations` in user or workspace settings. These merge on top
of the active color theme.

Pick entries under the theme label you use, or use the `[Theme Name]` key so they
apply only when that theme is active.

## Sapphire Night — stronger find match

```json
{
  "workbench.colorCustomizations": {
    "[Sapphire Night]": {
      "editor.findMatchBackground": "#FFD47799",
      "editor.findMatchBorder": "#FFD477"
    }
  }
}
```

## Midnight Lavender — quieter line numbers

```json
{
  "workbench.colorCustomizations": {
    "[Midnight Lavender]": {
      "editorLineNumber.foreground": "#8B84A8",
      "editorLineNumber.activeForeground": "#C6A9E3"
    }
  }
}
```

## Azure Dawn — sidebar emphasis

```json
{
  "workbench.colorCustomizations": {
    "[Azure Dawn]": {
      "sideBar.border": "#97B1D1",
      "list.activeSelectionBackground": "#3662C4",
      "list.activeSelectionForeground": "#FFFFFF"
    }
  }
}
```

## High contrast themes

HC variants use platform `hc-black` / `hc-light` selection colors. Customizing
`editor.selectionBackground` may reduce consistency with system HC expectations;
prefer syntax and UI keys you miss (for example `terminalCursor.foreground`).

## Product icon theme

Icons are independent of color theme. After installing the VSIX:

**Preferences: Product Icon Theme** → *Lavender Shades Icons*.

See also [product-icon-theme.md](product-icon-theme.md).