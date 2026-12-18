# 15: Typography, and diff settings are not configurable

- **Category:** visual and configuration
- **Severity:** P2
- **Owner:** diff-view (`packages/diff-view/src/parts/CreateDefaultState/CreateDefaultState.ts:21-38`)

## VS Code

The diff editors use the normal editor settings (`editor.fontFamily`, `editor.fontSize` 14, `editor.lineHeight` 19 at the default size, ligatures, `editor.wordWrap` via `diffEditor.wordWrap`). About 20 `diffEditor.*` settings change behavior, including `renderSideBySide`, `ignoreTrimWhitespace`, `renderIndicators`, `hideUnchangedRegions.*`, `diffAlgorithm`, `maxComputationTime` and `maxFileSize`.

## Lvce Editor

The diff view uses `fontFamily: 'monospace'`, `fontSize: 12` and `itemHeight: 20`, hard-coded in the default state, and reads no preferences. A `DiffView.setFontFamily` command exists, but nothing connects it to `editor.fontFamily`. At default settings the Lvce diff text is smaller and more widely spaced than VS Code's, and probably differs from Lvce's own text editor. There are no diff settings: mode, whitespace, indicators and word wrap are not configurable.

## Recommendation

Read `editor.fontFamily`, `editor.fontSize`, `editor.lineHeight` and `editor.letterSpacing` (as the editor worker does), and re-render on preference changes. Introduce the `diffEditor.*` settings that match the features in this report, starting with `renderSideBySide`, `ignoreTrimWhitespace`, `hideUnchangedRegions.enabled` and `wordWrap`.
