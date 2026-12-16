# Manual smoke test (pre-release)

Quick pass after theme or workbench changes. Check two dark, one light, and one HC theme.

## Editor

- [ ] TypeScript / TSX with **semantic highlighting** enabled
- [ ] Python, JSON, Markdown, YAML samples
- [ ] Bracket pair guides and find in file (match + selection)

## Workbench

- [ ] Git decorations: modified, deleted, untracked, ignored
- [ ] Sidebar list: active item, hover, filter widget
- [ ] Integrated terminal: 16 ANSI colors, cursor visible
- [ ] Diff editor and merge conflict view (if possible)

## Light palettes

- [ ] Azure Dawn or Lilac Bloom — readable for long reading session

## Extension packaging

- [ ] Install fresh `.vsix` from `npm run build:variants`
- [ ] **Preferences: Color Theme** — spot-check 3 palettes
- [ ] **Preferences: Product Icon Theme** → *Lavender Shades Icons* (1.0.3+)

Record theme names and VS Code version in the release notes or PR description.