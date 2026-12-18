# 05: Line diff quality, and different results in the two modes

- **Category:** correctness and diff quality
- **Severity:** P1
- **Owner:** lvce-editor/diff-worker (side-by-side: [`src/parts/Diff/Diff.ts`](https://github.com/lvce-editor/diff-worker/blob/260cd3f70690/src/parts/Diff/Diff.ts), [`src/parts/DiffInline/DiffInline.ts`](https://github.com/lvce-editor/diff-worker/blob/260cd3f70690/src/parts/DiffInline/DiffInline.ts)) and diff-view (inline: `packages/diff-view/src/parts/GetInlineDiffRows`, `GetLookAheadRows`)

## VS Code

VS Code uses the "advanced" diff algorithm (`diffEditor.diffAlgorithm: "advanced-wasm"` in 1.151). It is Myers-based, with heuristics that move hunk boundaries to blank lines and indentation changes, merge nearby hunks and refine changes to characters. Side-by-side and inline views show **the same** hunks. Moved code appears as one clean deletion plus one clean insertion (move detection, `diffEditor.experimental.showMoves`, is off by default).

## Lvce Editor

- **Side by side** uses `Diff.diffInline` from diff-worker. This is John Resig's unique-line-anchor algorithm. Changed blocks are paired line by line (`addChangedBlock`).
- **Inline** does not use diff-worker. diff-view computes the rows itself with a look-ahead algorithm (`getInlineDiffRows`).

So the same file pair produces different hunks depending on the mode:

- `edge/moved-block.ts` inline matches lone `}` and blank lines across the moved function. `helper0` shows as removed and re-added at the top, with deletions and insertions interleaved. VS Code shows a 7-line deletion and a 7-line insertion.
- `small/greeter.ts`: VS Code keeps the closing `}` of `greetAll` as unchanged context. Lvce marks it as deleted.

![moved-block.ts inline](../screenshots/matrix/edge__moved-block.ts--inline.png)

![greeter.ts inline](../screenshots/matrix/small__greeter.ts--inline.png)

## Recommendation

- Use one algorithm, in diff-worker, for both modes. Return hunks (line ranges) plus inner character changes and let diff-view only lay them out.
- Implement Myers/LCS with VS Code's post-processing: shift hunks to start or end on blank lines, prefer indentation boundaries and join hunks separated by one unchanged line. VS Code's `DefaultLinesDiffComputer` (`src/vs/editor/common/diff/defaultLinesDiffComputer/`) is MIT licensed and can serve as a reference.
- Add regression fixtures for moved blocks, duplicated `}`/blank lines and unbalanced last hunks.
