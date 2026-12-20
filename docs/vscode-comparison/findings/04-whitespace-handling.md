# 04: Leading and trailing whitespace changes are always shown; "Show whitespace" has no effect

- **Severity:** P1
- **Owner:** diff-view (pass the option), diff-worker (`ignoreTrimWhitespace`, added in diff-worker#46, not released yet: Lvce 0.130.0 bundles diff-worker 3.4.0)

## VS Code

`diffEditor.ignoreTrimWhitespace` is on by default. Re-indented lines and trailing spaces aren't changes. `edge/reindent.ts` shows only the two new lines (`if (…) {` and `}`), and `edge/whitespace-only.ts` and `edge/trailing-whitespace.ts` show no changes. The toolbar button "Show Leading/Trailing Whitespace Differences" turns this off.

## Lvce Editor

Every whitespace difference is a change: `reindent.ts` shows lines 2–4 replaced by 2–6. Clicking "Show whitespace" changes the button's state but nothing in the diff.

![reindent default vs toggled](../screenshots/behaviors/whitespace--2-toggled.png)

In `data/results/compare.md`, Lvce matches VS Code's diff _with whitespace shown_ for `whitespace-only.ts`, `reindent.ts`, `trailing-whitespace.ts`, `service.ts`, `models.py` and `handlers.go`. The whitespace-only hunks in the medium files are extra hunks.

## Recommendation

Release diff-worker with `ignoreTrimWhitespace`, call it with `!state.showWhitespace`, default to ignoring like VS Code, and label the button like VS Code. When a file only differs in whitespace, show a notice like the existing "Only line endings differ" one.
