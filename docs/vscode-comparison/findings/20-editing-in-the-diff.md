# 20: Editing in the diff loses keystrokes

- **Category:** correctness (editing)
- **Severity:** P1
- **Owner:** diff-view: [`ApplyEditInput.ts`](https://github.com/lvce-editor/diff-view/blob/1966ecc4f9c3/packages/diff-view/src/parts/ApplyEditInput/ApplyEditInput.ts#L11-L86), [`HandleBeforeInput.ts`](https://github.com/lvce-editor/diff-view/blob/1966ecc4f9c3/packages/diff-view/src/parts/HandleBeforeInput/HandleBeforeInput.ts), [`InsertLineBreak.ts`](https://github.com/lvce-editor/diff-view/blob/1966ecc4f9c3/packages/diff-view/src/parts/InsertLineBreak/InsertLineBreak.ts)

## Test

The test opened `small/greeter.ts` side by side and clicked line 2 of the modified (right) side. It then pressed End and Enter and typed `export const added = 42` with Playwright's `keyboard.type`, first with 100 ms between keys and then a second time with 20 ms between keys. A human typing quickly is at about 50–100 ms per key, and key repeat is faster.

## VS Code

Both lines arrive complete (`export const added = 42` twice). The diff updates while typing. The tab shows the dirty marker (●), and the overview ruler and gutter `+` markers include the new lines.

![VS Code after typing at 20 ms per key](../screenshots/behaviors/vscode--edit--2-typed-20ms-per-key.png)

## Lvce Editor

Editing the modified side works in principle: the new lines show up as insertions and the diff is recomputed live. But keystrokes are lost:

| Typed                     | Delay per key | Text that arrived        |
| ------------------------- | ------------- | ------------------------ |
| `export const added = 42` | 100 ms        | `xport const added = 42` |
| `export const added = 42` | 20 ms         | `xorton d =42`           |

At 100 ms the first character after Enter is lost. At 20 ms about half of the characters are lost. The same happened in the find test ([19](19-find-in-diff.md)), where `weight * 2` arrived as `wegh *2`. The tab does not show that the file has unsaved changes.

![Lvce after typing at 100 ms per key](../screenshots/behaviors/lvce--edit--1-typed-100ms-per-key.png)

![Lvce after typing at 20 ms per key](../screenshots/behaviors/lvce--edit--2-typed-20ms-per-key.png)

## Likely cause

Every `beforeinput` event runs `DiffView.handleBeforeInput`, which calls `applyEditInput(state, state.inputValue + data)`. `applyEditInput` awaits a full re-diff (`getInlineDiffState`, line 37) and syntax highlighting (`loadSyntaxHighlighting`, line 44). It then returns `{ ...state, ... }` built from the state captured **before** the awaits. Line 53 has an ESLint suppression that says so: `wrapCommand` "only passes the captured state".

So when a key arrives while the previous key is still being diffed, both handlers start from the same `inputValue`, and the one that finishes last overwrites the other. Enter (`insertLineBreak`) goes through the same path, which explains why the first character after Enter is lost even at 100 ms. The more work a re-diff takes, the more keys are lost, so larger files make it worse.

The e2e test that covers this path, [`diff.edit-right-side`](https://github.com/lvce-editor/diff-view/blob/1966ecc4f9c3/packages/e2e/src/diff.edit-right-side.ts), is currently skipped (`skip = 1`) and only calls `DiffView.handleInput` once.

## Recommendation

- Apply the text change to the latest state synchronously, and compute the diff and highlighting afterwards. Discard stale diff results, for example by keeping a version counter and ignoring results for older versions. Alternatively, queue edit commands so that each one starts from the result of the previous one.
- Add an e2e test that types a line quickly (`keyboard.type` with a small delay) into the modified side and checks the resulting text.
- Show the dirty state in the tab, as VS Code does, and make sure Ctrl+S saves the modified side.
