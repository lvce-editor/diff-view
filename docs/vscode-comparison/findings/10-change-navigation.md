# 10: Next/previous change navigation is a no-op

- **Category:** feature gap
- **Severity:** P1
- **Owner:** diff-view (`packages/diff-view/src/parts/JumpToNextChange/JumpToNextChange.ts`, `JumpToPreviousChange/JumpToPreviousChange.ts`, `GetKeyBindings/GetKeyBindings.ts`)

## VS Code

- **Alt+F5 / Shift+Alt+F5** and the ↑/↓ title actions go to the next or previous change and move the cursor there.
- **F7 / Shift+F7** open the _Accessible Diff Viewer_ at the next or previous hunk (`2/6: @@ -81,5 +81,9 @@`). It lists the hunk lines with both line numbers and can be navigated by keyboard and screen reader.
- On open, the editor reveals the first change ([16](16-scroll-bar-and-overview-ruler.md)).

![VS Code F7](../screenshots/behaviors/vscode--navigation--2-after-f7-twice.png)

![VS Code Alt+F5](../screenshots/behaviors/vscode--navigation--3-after-alt-f5.png)

## Lvce Editor

`DiffView.jumpToNextChange` and `DiffView.jumpToPreviousChange` are registered commands, but both return the state unchanged. There are no keybindings for them (`getKeyBindings` only contains cursor and editing keys) and no toolbar buttons. Pressing F7 or Alt+F5 in the diff does nothing.

![Lvce F7 / Alt+F5](../screenshots/behaviors/lvce--navigation--3-after-alt-f5.png)

## Recommendation

Implement both commands on top of the hunk list: find the first hunk that starts after (or before) the cursor or viewport, set `minLineY`/`deltaY` so it is visible with some context, and move the right cursor there. Bind Alt+F5 / Shift+Alt+F5 (and F7 / Shift+F7 until an accessible diff viewer exists), add ↑/↓ actions to the toolbar ([12](12-toolbar-and-actions.md)), and wrap around at the ends as VS Code does.
