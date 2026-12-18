# 01: Side-by-side mode cuts off the last rows of the file

- **Category:** correctness (missing content)
- **Severity:** P0
- **Owner:** diff-view (`packages/diff-view/src/parts/ReloadContent/ReloadContent.ts:51`, `packages/diff-view/src/parts/GetTotalLineCount/GetTotalLineCount.ts:29`)

## VS Code

Every line of both files is reachable. Filler (hatched) rows keep unchanged lines aligned, and the scrollable height covers all aligned rows.

## Lvce Editor

In side-by-side mode the scrollable row count is `Math.max(leftLineCount, rightLineCount)`. Aligned display rows also include filler rows, so the display can have more rows than either file. In that case the last rows are never rendered, and scrolling cannot reach them.

- `small/greeter.ts`: deleted lines 17 and 18 (`return greetings.map(greet)`, `}`) are missing from the left pane. Inline mode shows them.
- `edge/moved-block.ts`: the moved function's new location (right lines 24–30) never appears. The right pane ends with a filler row followed by blank space.

![greeter.ts side by side](../screenshots/matrix/small__greeter.ts--side.png)

![moved-block.ts side by side](../screenshots/matrix/edge__moved-block.ts--side.png)

## Recommendation

Derive `totalLineCount` (and the scroll bar height) from the aligned row map, for example `getVisibleInlineDiffRows(inlineChanges).length` / `getDiffRowMap(state).left.displayToDocument.length`, instead of the maximum of the raw line counts. Update it in `ReloadContent`, `DeleteLeft`, `DeleteRight` and `GetTotalLineCount`. Add an e2e test in which the last hunk deletes more lines than it inserts, and one in which it inserts more than it deletes.
