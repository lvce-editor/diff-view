# 12: Toolbar and actions

- **Category:** visual and UX
- **Severity:** P2
- **Owner:** diff-view (`GetDiffEditorButtonsDom`, `GetWhitespaceToggleDom`, `GetDiffModeToggleDom`, `RenderCss`)

## VS Code

Diff actions are icon buttons in the **editor title bar**, outside the text area:

- Open File
- Previous Change / Next Change
- Show Leading/Trailing Whitespace Differences (`¶`)
- Toggle Collapse Unchanged Regions
- Split Editor
- More actions (`…`)

The inline/side-by-side toggle is a command and menu action that is persisted in `diffEditor.renderSideBySide`. It does not cover the text.

The tab label is italic for preview editors and shows the `M` decoration and "(Working Tree)". Breadcrumbs, a "Text Diff Editor" switcher and sticky scroll are shown above the editors.

## Lvce Editor

Two text buttons, "Show whitespace" and "Inline" / "Side by side", **float over the right pane** at the top right. They cover code on long lines (`edge/long-lines.ts`) and the top of the scroll bar change markers (`large/*`). There is no Open File, previous/next, swap or collapse action, no breadcrumbs, and no sticky scroll in diffs.

![long-lines.ts](../screenshots/matrix/edge__long-lines.ts--side.png)

## Recommendation

Move the actions into the editor group title or toolbar contribution (as for normal editors) and use icons with tooltips. Add Open File, Previous/Next Change (see [10](10-change-navigation.md)), Collapse Unchanged ([11](11-collapse-unchanged-regions.md)) and Swap. Remove the absolutely positioned `.DiffEditorButtons` overlay from the content area.
