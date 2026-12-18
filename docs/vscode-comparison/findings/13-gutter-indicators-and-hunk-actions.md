# 13: Gutter, change indicators and hunk actions

- **Category:** visual and feature gap
- **Severity:** P2
- **Owner:** diff-view (`GetLineNumberDom`, `GetLineNumberClassName`, `GetSashDom`, `RenderCss`)

## VS Code

- Side by side: `+`/`−` indicators next to the line numbers of changed lines (`diffEditor.renderIndicators: true`). Line numbers use the normal editor line-number color; the active line number is highlighted.
- Between the panes, a margin with "Revert Block" (`→`) and a gutter menu (stage/revert) appears on hover (`renderMarginRevertIcon`, `renderGutterMenu`).
- The original side is read-only (`originalEditable: false`); the modified side is editable.

## Lvce Editor

- Changed line numbers are tinted red or green, and a 3 px accent bar is drawn on the left of each changed row. This is clear, but there is no `+`/`−` indicator in side-by-side mode.
- The vertical sash between the panes is a wide, light grey bar (the panes are resizable). There are no revert or stage arrows.
- A text caret is drawn in the right pane at line 1, column 1 even before the diff is focused.

![README.md](../screenshots/matrix/small__README.md--side.png)

## Recommendation

Add an indicator column (or prefix the line-number cell) with `+`/`−`. Add hunk actions (revert block, stage block) in the middle margin, backed by the source control provider. Make the sash thinner and use `--SashBackground` colors from the theme. Only render the caret when the diff editor has focus.
