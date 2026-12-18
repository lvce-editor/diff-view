# 16: Scroll bar, overview ruler and initial position

- **Category:** visual and behavior
- **Severity:** P2
- **Owner:** diff-view (`GetScrollBarDom`, `GetScrollBarBackgroundImage`, `LoadContent`/`GetMinLineY`)

## VS Code

- The modified editor has an overview ruler with two columns (removed and inserted) plus a viewport indicator. The original editor has its own thin ruler.
- On open, VS Code **scrolls to the first change** (for example `medium/service.ts` starts at line 40 so that the hunk at line 63 is visible) and puts the cursor there.
- The panes scroll in sync.

## Lvce Editor

- The scroll bar shows change markers (red and green lines) over the whole height. This is good and close to VS Code. The thumb is a translucent box.
- The diff opens at line 1, even when the first change is thousands of lines down.
- The panes scroll in sync vertically (see the `--scrolled` screenshots). Long lines are cut at the pane edge (`edge/long-lines.ts`). Horizontal scrolling was not tested.

![service.ts](../screenshots/matrix/medium__service.ts--side.png)

## Recommendation

Reveal the first hunk on open (keep the saved scroll position when restoring a session). Add a viewport indicator to the marker column, or reuse the editor's overview ruler.
