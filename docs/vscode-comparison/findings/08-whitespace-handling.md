# 08: Whitespace handling ("Show whitespace" changes nothing)

- **Category:** behavior
- **Severity:** P1
- **Owner:** diff-view (`ToggleWhitespace`, `GetWhitespaceToggleDom`, `GetDiffEditorVirtualDom`) and diff-worker (no ignore option)

## VS Code

`diffEditor.ignoreTrimWhitespace` is `true` by default. Changes that only touch leading or trailing whitespace are hidden, and the editor shows a **"Show Whitespace Differences"** button when nothing else changed. The `¶` toolbar action ("Show Leading/Trailing Whitespace Differences") toggles the setting, after which whitespace-only lines show with character highlights on the added indentation.

![VS Code default](../screenshots/behaviors/vscode--whitespace--1-default.png)

![VS Code toggled](../screenshots/behaviors/vscode--whitespace--2-toggled.png)

## Lvce Editor

- Whitespace-only changes are always shown as changed lines.
- The toggle starts as "Show whitespace", even though whitespace changes are already shown. Clicking it only changes the label to "Hide whitespace". `showWhitespace` is used only by the button DOM (`GetWhitespaceToggleDom`) and never reaches the diff computation or the rendering.

![Lvce default](../screenshots/behaviors/lvce--whitespace--1-default.png)

![Lvce toggled](../screenshots/behaviors/lvce--whitespace--2-toggled.png)

## Recommendation

Add an `ignoreTrimWhitespace` option to diff-worker: compare lines with leading and trailing whitespace trimmed, and still render the original text. Wire the toggle to it, default to ignoring as VS Code does, and label the action from the user's point of view ("Show leading/trailing whitespace differences"). Show an empty-state hint when all differences are whitespace-only.
