# 04: Source Control always opens inline diffs, and the mode does not adapt to the width

- **Category:** behavior and layout
- **Severity:** P1
- **Owner:** source-control-view: [`packages/source-control-worker/src/parts/HandleClickFile/HandleClickFile.ts:18`](https://github.com/lvce-editor/source-control-view/blob/bf2fdbfd1411/packages/source-control-worker/src/parts/HandleClickFile/HandleClickFile.ts#L18), [`OpenDiffEditor.ts:12`](https://github.com/lvce-editor/source-control-view/blob/bf2fdbfd1411/packages/source-control-worker/src/parts/OpenDiffEditor/OpenDiffEditor.ts#L12). Also diff-view, for responsive switching.

## VS Code

Diffs open side by side by default (`diffEditor.renderSideBySide: true`). When the **editor** is narrower than `diffEditor.renderSideBySideInlineBreakpoint` (900 px), VS Code switches to inline automatically, and it switches back when space grows (`diffEditor.useInlineViewWhenSpaceIsLimited: true`). The "Toggle Inline View" action and the setting are persisted.

![VS Code at 760 px](../screenshots/behaviors/vscode--narrow--1-760px-wide.png)

## Lvce Editor

`HandleClickFile` passes the Source Control **view's** own width (about 240 px in the sidebar) to `openDiffEditor`. That width is compared with the 800 px `inlineDiffEditorBreakpoint`, so the check is always true and every diff opened from Source Control is `inline-diff://`, even in a 1600 px window. All side-by-side screenshots in this report were taken after clicking the "Side by side" button. The chosen mode is not persisted, and the view does not switch modes after the window is resized.

![Lvce at 760 px](../screenshots/behaviors/lvce--narrow--1-760px-wide.png)

## Recommendation

- Decide the mode from the main editor area width (or open `diff://` and let the diff view decide), using VS Code's 900 px breakpoint.
- Add an explicit setting (`diffEditor.renderSideBySide`) and remember the last toggle.
- In diff-view, switch to inline in `handleResize`/`resize` below the breakpoint and back above it, as VS Code does. Keep the user's explicit choice when they toggle manually.
