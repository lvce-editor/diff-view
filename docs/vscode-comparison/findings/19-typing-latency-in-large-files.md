# 19: Typing gets slow in large files

- **Severity:** P1
- **Owner:** diff-view (`EditCommand`, `GetEditDecorations`), diff-worker

## Measurement

Typing latency is the time from a key press until the diff's DOM changes, measured for 10 keys pressed 250 ms apart (`scripts/measure.js`, 3 runs, median):

| Fixture              | Lines  | VS Code | Lvce Editor                                            |
| -------------------- | ------ | ------- | ------------------------------------------------------ |
| `medium/service.ts`  | ~500   | 19 ms   | 36 ms                                                  |
| `large/renderer.ts`  | 10,000 | 25 ms   | 198 ms                                                 |
| `large/records.json` | 20,000 | 36 ms   | 201 ms (one run: 9 of 10 keys took longer than 250 ms) |
| `large/huge.ts`      | 30,000 | 60 ms   | every key took longer than 250 ms                      |

A slower probe typed `QQabc` (300 ms per key, finished after 1.5 s) at the end of line 72 and read the line back. The keys aren't lost, they arrive late:

| Fixture             | Text visible after    |
| ------------------- | --------------------- |
| `large/renderer.ts` | between 1.6 and 2.2 s |
| `large/huge.ts`     | between 2.1 and 4.1 s |

## Cause

`runEditCommand` applies the edit to the state right away, then calls `getEditDecorations`. That recomputes the diff of both complete files (`Diff.diffInline`) and the syntax highlighting of both complete files for every keystroke. VS Code updates the text model incrementally, tokenizes only the changed lines, and recomputes the diff asynchronously, debounced.

## Recommendation

Render the edited line immediately, debounce the re-diff, re-tokenize only from the edited line onward, and move the diff off the path that delays rendering. Add a measurement like `measure.js` to CI for a 10,000-line file.
