# 19: Find (Ctrl+F) in a diff

- **Category:** feature and behavior
- **Severity:** P1
- **Owner:** diff-view (`ShowSearch`, `HandleSearchInput`, `GetDiffSearchHeaderDom`, keybindings)

## VS Code

Ctrl+F opens the normal find widget for the focused side, with case, whole-word and regex toggles, "2 of 2" counts, match highlights in the overview ruler, and Enter/Shift+Enter navigation.

![VS Code find](../screenshots/behaviors/vscode--search--1-find-weight-2.png)

## Lvce Editor

diff-view has `DiffView.showSearch` and a search header (`diff.search-*` e2e tests), but in the packaged app Ctrl+F does not open it while the diff has focus. In the test, the typed query `weight * 2` was **inserted into the modified file** instead, and the diff immediately showed a new inserted line 3. The keystrokes also arrived incomplete: the line reads `wegh *2` (see [20](20-editing-in-the-diff.md)).

![Lvce Ctrl+F](../screenshots/behaviors/lvce--search--1-find-weight-2.png)

## Recommendation

Bind Ctrl+F (when the diff editor has focus) to `DiffView.showSearch` and Escape to `DiffView.hideSearch`. Highlight matches in both panes and in the scroll bar markers, and support next/previous match.
