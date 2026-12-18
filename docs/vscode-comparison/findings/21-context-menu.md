# 21: Context menu

- **Category:** feature gap
- **Severity:** P3
- **Owner:** diff-view (`GetMenuEntries`, `GetMenuEntries2`, `HandleContextMenu`)

## VS Code

Right-clicking the modified side shows the full editor context menu (Go to Definition and other language features, Rename, Format, Refactor), the diff-specific **Stage Selected Ranges** and **Revert Selected Ranges**, Cut/Copy/Paste and Command Palette.

![VS Code context menu](../screenshots/behaviors/vscode--contextmenu--1-context-menu.png)

## Lvce Editor

The menu contains Cut, Copy and Paste.

![Lvce context menu](../screenshots/behaviors/lvce--contextmenu--1-context-menu.png)

## Recommendation

Add "Stage Selected Ranges" and "Revert Selected Ranges" (hunk-level staging is the most useful diff-specific action), "Open File", and the "Toggle Inline View" / "Show whitespace" actions. Language features can follow once the right pane is backed by a regular text model.
