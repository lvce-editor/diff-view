# 07: Character-level (inner) change highlights

- **Category:** visual
- **Severity:** P2
- **Owner:** diff-view (`packages/diff-view/src/parts/GetVisibleLines/GetVisibleLines.ts`, `getChangedRanges`; `packages/diff-view/src/parts/RenderCss/RenderCss.ts`, `.DiffToken--changed`)

## VS Code

- Removed characters get a stronger red (`diffEditor.removedTextBackground`), inserted characters a stronger green (`diffEditor.insertedTextBackground`), on top of the line backgrounds.
- Ranges are computed per hunk and extended to word boundaries. Small edits such as `weight + 5` → `weight * 2 + 5` highlight exactly ` * 2`. When most of a line changed, VS Code highlights the whole line instead of many fragments.
- In whole-line replacements (`computeScore7` → `ScoreCache7`) no inner ranges are drawn, only the block backgrounds.

## Lvce Editor

- The same amber `rgba(245, 158, 11, 0.22)` with `border-radius: 4px` is used on **both** sides, so deleted and inserted characters look alike and the highlight clashes with the red and green line backgrounds.
- Ranges come from a per-line character LCS of the paired lines. For unrelated paired lines, such as the `computeScore7` block in `large/huge.ts`, this produces many tiny fragments (`Comput`/`e`/`s`/`the`/`weight`…) instead of a clean block.
- Above `maxInlineDiffMatrixSize` (10,000 cells) a fallback highlights the whole middle span.
- Grapheme handling is good: CJK, combining marks and emoji with skin tones in `edge/unicode.txt` highlight correctly.

![huge.ts scrolled](../screenshots/matrix/large__huge.ts--scrolled--side.png)

![unicode.txt](../screenshots/matrix/edge__unicode.txt--side.png)

## Recommendation

- Use separate theme colors for removed and inserted text ([14](14-theming-and-colors.md)).
- Compute character changes per hunk in diff-worker, refine them to word boundaries, and skip refinement when the similarity is low, as the refinement step of VS Code's `DefaultLinesDiffComputer` does. Remove the rounded corners so adjacent ranges join seamlessly.
