# 06: Inline mode presentation

- **Category:** visual and behavior
- **Severity:** P1
- **Owner:** diff-view (`GetInlineDiffRowText`, `GetInlineDiffLineNumberDom`, `GetInlineDiffEditorVirtualDom`, `GetInlineDiffRows`)

## VS Code

- Two separate line-number columns (original and modified), plus a `+`/`−` indicator column in the gutter (`diffEditor.renderIndicators`).
- All deleted lines of a hunk come first, followed by all inserted lines. Deleted lines are rendered as view zones, not as editable text.
- Character-level changes are highlighted on both deleted (red) and inserted (green) lines.
- A margin action reverts a hunk (`diffEditor.renderMarginRevertIcon`). Hovering the gutter shows stage and revert actions.

![greeter.ts inline](../screenshots/matrix/small__greeter.ts--inline.png)

## Lvce Editor

- `- ` and `+ ` prefixes are part of the **row text** (`GetInlineDiffRowText`). They shift the code by two columns, and copying the text includes them.
- Both line numbers are packed into one gutter cell (`"88 85"`, `" 4"`) instead of two aligned columns. Numbers are right-aligned per cell, so mixed widths look ragged.
- In changed blocks, deleted and inserted lines are **interleaved** (`-81`, `+81`, `-82`, `+82`, …; see `medium/service.ts` scrolled). That makes replaced blocks hard to read.
- No character-level highlights in inline mode.
- No revert or stage actions.

![service.ts inline scrolled](../screenshots/matrix/medium__service.ts--scrolled--inline.png)

## Recommendation

- Move the `+`/`-` markers into a dedicated gutter column and render two line-number columns.
- Emit all deletions of a hunk before its insertions (this follows naturally from returning hunks, see [05](05-diff-algorithm-quality.md)).
- Reuse the side-by-side character ranges in inline rows ([07](07-character-level-highlights.md)).
