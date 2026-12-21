# 02: The HEAD version loses its final newline (spurious last-line insertion)

- **Category:** correctness
- **Severity:** P0
- **Owner:** lvce-editor/git, not diff-view: [`packages/node/src/parts/Exec/Exec.js:38`](https://github.com/lvce-editor/git/blob/eb824df2efcb/packages/node/src/parts/Exec/Exec.js#L38). It surfaces in the diff view.

## VS Code

When both versions end with a newline, the end of the file is unchanged. When the working tree removes the final newline (`edge/trailing-newline.txt`), VS Code shows the empty last line of HEAD as deleted.

## Lvce Editor

The git extension runs `git show HEAD:<file>` through `execa` with the default `stripFinalNewline: true`. The HEAD side of every Source Control diff therefore lacks its final newline, which has two effects:

- Every file that ends with a newline (almost all files) gets an extra **inserted empty last line**. Examples: `small/README.md` line 17, `edge/long-lines.ts` line 4, and the `+` row at the end of most inline screenshots.
- Removing the final newline (`edge/trailing-newline.txt`) shows **no change at all**.

![trailing-newline.txt](../screenshots/matrix/edge__trailing-newline.txt--side.png)

![README.md](../screenshots/matrix/small__README.md--side.png)

## Recommendation

- In the git extension, pass `stripFinalNewline: false` for content commands such as `git show`, or read stdout as a Buffer.
- Optionally show a VS Code-like "No newline at end of file" hint when exactly one side lacks a final newline. Today an e2e test only covers the diff view itself (`diff.trailing-newline-combinations`), not the git provider.
