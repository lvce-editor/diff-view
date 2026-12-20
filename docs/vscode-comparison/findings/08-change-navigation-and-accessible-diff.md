# 08: No way to jump between changes; no accessible diff viewer

- **Severity:** P1
- **Owner:** diff-view (`GetKeyBindings`, `GetDiffEditorActionsDom`, `JumpToNextChange`)

## VS Code

- Toolbar: "Previous Change (Shift+Alt+F5)" and "Next Change (Alt+F5)". In `many-hunks.ts` (changes at lines 10, 30, 50 …) each press moves the cursor to the next change (Ln 10 → 30 → 50) and scrolls it into view. Past the last change it wraps to the first.
- F7 / Shift+F7 open the Accessible Diff Viewer: a keyboard and screen-reader friendly list of hunks (`1/1: @@ -6,10 +6,12 @@` with both line numbers).

## Lvce Editor

`DiffView.jumpToNextChange` / `jumpToPreviousChange` exist (PR #470), but there's no keybinding and no toolbar button. Alt+F5, Shift+Alt+F5 and F7 do nothing: the cursor stays on line 7 and the view doesn't move. The toolbar has 5 buttons (Open File, Swap Sides, Collapse unchanged regions, Show whitespace, Switch to Inline/Side by side).

![Alt+F5](../screenshots/behaviors/navigate-alt-f5--1-after-alt-f5-x3.png)

## Recommendation

Bind Alt+F5 / Shift+Alt+F5 when the diff has focus, add ↑/↓ buttons to the title toolbar, wrap around at the ends, and move the cursor to the first line of the change. An accessible diff viewer (F7) can follow.
