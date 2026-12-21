# 09: CRLF and LF changes mark every line as changed

- **Category:** correctness
- **Severity:** P1
- **Owner:** diff-view (`packages/diff-view/src/parts/GetLines/GetLines.ts:2`) and diff-worker

## VS Code

`edge/crlf.txt` changes only from LF to CRLF. VS Code normalizes line endings for the line diff, so no line is marked as changed. The difference is visible in the status bar (`CRLF`), and the file is still listed as modified in Source Control.

![crlf.txt](../screenshots/matrix/edge__crlf.txt--side.png)

## Lvce Editor

`getLines` splits on `\n` only, so every line of the CRLF side keeps a trailing `\r`. Every line is therefore different, and all lines are marked deleted and inserted even though the visible text is identical. With [02](02-final-newline-stripped-from-head.md) there is also an extra inserted empty line.

## Recommendation

Split on `/\r\n|\r|\n/` for display and diffing, and record the line ending of each side separately. When only the line endings differ, show a short notice such as "Only line endings differ (LF → CRLF)" instead of marking all lines.
