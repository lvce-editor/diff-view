# 02: Inline mode shows a different, coarser diff than side by side

- **Severity:** P0 (wrong content)
- **Owner:** diff-view (`GetInlineDiffRows`, `GetInlineDiffState`, `GetVisibleInlineDiffRows`)

## VS Code

Inline and side by side show the same hunks. For `edge/only-deletions.ts` (lines 4–8 and 15 deleted) that's two pure deletions.

## Lvce Editor

Side by side matches VS Code. Inline mode marks lines 4–21 as deleted and lines 4–15 as inserted: the whole rest of the file is shown as replaced, with character highlights on the numbers.

![only-deletions inline](../screenshots/matrix/edge__edge__only-deletions.ts--inline.png)

The same happens elsewhere (`data/results/compare.md`, column "Lvce inline"):

| Fixture                  | Side by side vs VS Code                                                      | Inline vs VS Code                                |
| ------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| `edge/only-deletions.ts` | identical                                                                    | 12 extra deleted, 12 extra inserted lines        |
| `medium/handlers.go`     | identical to VS Code with whitespace shown ([04](04-whitespace-handling.md)) | 238 extra deleted, 235 extra inserted, 3 missing |
| `medium/data.json`       | 6 extra deleted, 5 extra inserted, 1 missing                                 | 171 extra deleted, 166 extra inserted            |
| `small/greeter.ts`       | identical                                                                    | 2 deleted lines marked on the wrong rows         |
| `small/button.css`       | identical                                                                    | 2 inserted lines marked on the wrong rows        |

Both modes load their changes with `Diff.diffInline` (`ReloadContent`, `GetInlineDiffState`), so the difference most likely comes from how the inline rows are derived from them.

## Recommendation

Derive the inline rows from the same hunk list as side by side: for each hunk, the deleted lines followed by the inserted lines, and unchanged lines once. Add an e2e test per fixture that compares the sets of deleted and inserted line numbers in both modes.
