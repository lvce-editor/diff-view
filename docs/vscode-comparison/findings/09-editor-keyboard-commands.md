# 09: Common editor keys and commands don't work in the diff

- **Severity:** P1 (each item is small; together they make the diff feel unlike an editor)
- **Owner:** diff-view (`GetKeyBindings`, cursor and selection state)

`getKeyBindings` only binds Enter, Backspace, Delete, the arrow keys, Home, End, Ctrl+F, Ctrl+S and Escape. The scenarios found:

| Action                                        | VS Code                                             | Lvce Editor                                                    |
| --------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------- |
| Ctrl+G, line 250                              | goes to line 250                                    | nothing                                                        |
| Ctrl+End / PageUp / Ctrl+Home                 | Ln 506 / Ln 462 / Ln 1                              | cursor and view don't move                                     |
| Shift+Alt+Down twice, type `// `              | three cursors, three lines commented                | one cursor                                                     |
| Double click a word                           | 18 other occurrences highlighted                    | no occurrence highlight                                        |
| Alt+Z (toggle word wrap)                      | the long line wraps (12 rendered rows instead of 4) | nothing (the `diffEditor.wordWrap` setting from PR #474 works) |
| Ctrl+Z after typing `export const added = 42` | removes ` 42` (a word)                              | removes `2` (one character)                                    |
| Type in the left (original) side              | "Cannot edit in read-only editor" message           | nothing happens, no message                                    |
| Inline mode: click a line, ArrowDown          | cursor moves Ln 1 → 13                              | no cursor at all; inline mode isn't editable                   |

## Recommendation

Add the standard navigation keys (Ctrl+Home/End, PageUp/Down, Ctrl+G) and word-wise undo grouping first. Then add a cursor and editing in inline mode (edits go to the modified side), a read-only message for the original side, occurrence highlights, Alt+Z and multiple cursors.
