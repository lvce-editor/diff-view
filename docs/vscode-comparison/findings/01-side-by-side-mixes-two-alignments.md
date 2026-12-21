# 01: Side by side shows rows of two different alignments (lines appear twice)

- **Severity:** P0 (wrong content)
- **Owner:** diff-view (`GetVisibleLinesState`, `GetDiffRowMap`, `GetVisibleRows`)
- **Fixture:** `edge/moved-block.ts` (a function moved from the top of the file to the bottom)

## VS Code

One consistent diff: lines 1–7 deleted on the left, the same function inserted as lines 24–31 on the right. Every line of each file appears once.

## Lvce Editor

The view combines two alignments of the same file. At the top, lines 1–7 are deleted and the helpers are unchanged, as in VS Code. Further down, filler rows appear on **both** sides at the same height. Below them the right side shows lines 1–24 a second time, now marked as inserted, while the left side marks lines 6–29 as deleted. Right-side lines 1–22 are visible twice: once as unchanged and once as inserted. Scrolling back to the top shows the same mix, so the result doesn't depend on scroll position. It comes from how the rows are built.

![top](../screenshots/matrix/edge__edge__moved-block.ts--side.png)

The extracted rows (`data/results/compare.json`) show the same thing: only right lines 23–24 are classified as inserted, and the moved function (25–31) as unchanged.

## Recommendation

Build side-by-side rows from one list of hunks (the one `Diff.diffInline` returns), so that every original and every modified line is emitted exactly once, in order, with filler only on the side that has fewer lines in a hunk. Add an e2e test with this fixture that checks every line number appears exactly once on each side.
