# 15: Tab titles and tooltips

- **Severity:** P2
- **Owner:** diff-view / main-area-worker (tab title and URI), source-control-view

|                              | VS Code                                                                                                                                | Lvce Editor                                                                                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Title                        | `greeter.ts (Working Tree)`, `staged.ts (Index)`, `renamed-after.ts (Index)`, `deleted-file.ts (Deleted)`, `binary.png (Working Tree)` | `greeter.ts`; a deleted file's tab has an empty title, and 3 of 40 behavior scenarios read an empty title right after opening a normal file |
| Tooltip                      | `~/repo/small/greeter.ts (Working Tree)`                                                                                               | `diff://data://import { formatName } from…`: the entire HEAD content of the file, embedded in the URI                                       |
| Dirty indicator after typing | ● on the tab                                                                                                                           | ● on the tab (PR #461); matches                                                                                                             |

Embedding the whole left file in the `diff://data://…` URI also puts it into the tab tooltip, and wherever the URI is stored (for example in restored editor state).

## Recommendation

Use a short URI that references the versions (for example `git-diff://<path>?ref=HEAD` / `?ref=index`) and resolve the content on load. Give the tab a label with the version suffix and show the file path in the tooltip.
