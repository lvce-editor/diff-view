# 14: Theming and colors

- **Category:** visual
- **Severity:** P2
- **Owner:** diff-view (`packages/diff-view/src/parts/RenderCss/RenderCss.ts:80-91`, `:384`; `GetScrollBarBackgroundImage`)

## VS Code

All diff colors are theme colors, so every theme, including light and high-contrast themes, can restyle them:

- `diffEditor.insertedLineBackground`, `diffEditor.removedLineBackground` (line backgrounds)
- `diffEditor.insertedTextBackground`, `diffEditor.removedTextBackground` (character ranges)
- `diffEditor.diagonalFill` (hatched filler rows)
- `diffEditorGutter.*`, `diffEditorOverview.*`, `diffEditor.unchangedRegion*`

## Lvce Editor

Diff colors are hard-coded `rgba(...)` values in `RenderCss`: `--DiffDeletionBackground`, `--DiffInsertionBackground`, the accents, the amber `.DiffToken--changed`, the filler pattern and the button colors. The scroll bar marker colors are also hard-coded in `GetScrollBarBackgroundImage`. Only the editor background, foreground and sidebar colors come from the theme. On a light theme the dark-tuned foreground colors (`#ffb3ad`, `#b7f7c0`) and translucent white overlays are likely to have poor contrast.

## Recommendation

Define theme color ids that match VS Code's names (`diffEditor.*`) in the color theme contribution. Map them to CSS variables with the current values as dark defaults, plus light and high-contrast defaults. Use these variables for the markers too, for example by drawing the markers with DOM elements or reading the variables when building the marker gradient.
