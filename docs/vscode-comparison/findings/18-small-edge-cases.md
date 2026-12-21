# 18: Smaller edge cases

- **Severity:** P3
- **Owner:** diff-view, diff-worker

| Fixture                                                                                                          | VS Code                                                | Lvce Editor                                                                                        |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `edge/bom.txt` (a UTF-8 byte order mark added)                                                                   | no change (the BOM isn't part of the text)             | line 1 marked deleted and inserted with no visible difference                                      |
| `edge/empty-to-content.txt`, `content-to-empty.txt`, `added-file.ts`, `deleted-file.ts`                          | the empty side shows one empty line, marked as changed | the empty side shows filler only; the empty line after the last newline is numbered but not marked |
| `edge/added-file.ts` (untracked)                                                                                 | opens as a normal editor                               | opens as a diff against an empty file (more informative; fine)                                     |
| `edge/deleted-file.ts`                                                                                           | read-only "(Deleted)" editor                           | diff with everything deleted (fine), but the tab has no title ([15](15-tabs-and-titles.md))        |
| `edge/crlf.txt` (only line endings)                                                                              | no changes, no notice                                  | notice "Only line endings differ (LF → CRLF)" (PR #459), better than VS Code                       |
| `edge/mixed-eol.txt`, `unicode.txt`, `bidi-combining.txt`, `tabs.go`, `minified.js`, `no-final-newline-both.txt` |                                                        | line diff identical to VS Code                                                                     |

## Recommendation

Strip a BOM before diffing and show a notice ("Only the byte order mark differs") like the line-ending one. Mark the empty line of an empty side as VS Code does.
