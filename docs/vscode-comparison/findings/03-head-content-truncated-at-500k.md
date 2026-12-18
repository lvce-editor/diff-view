# 03: The HEAD version is truncated after 500,000 characters

- **Category:** correctness (large files)
- **Severity:** P0
- **Owner:** lvce-editor/git, not diff-view: [`packages/node/src/parts/Exec/Exec.js:39-41`](https://github.com/lvce-editor/git/blob/eb824df2efcb/packages/node/src/parts/Exec/Exec.js#L39-L41)

## VS Code

`large/huge.ts` (669,932 bytes, 30,000 lines) diffs correctly. The overview ruler shows its 225 small hunks spread over the whole file.

## Lvce Editor

`Exec.exec` truncates stdout to `maxSize = 500_000` characters. For `git show HEAD:large/huge.ts`, the HEAD side ends in the middle of line 22,434. Everything after that point shows as **inserted**, which is about 7,600 lines. The scroll bar markers show a solid green block over the last quarter of the file (500,000 / 669,932 = 74.6%).

![huge.ts](../screenshots/matrix/large__huge.ts--side.png)

![huge.ts around line 22,540](../screenshots/behaviors/lvce--truncation--1-around-line-22540.png)

![VS Code huge.ts around line 22,540](../screenshots/behaviors/vscode--truncation--1-around-line-22540.png)

## Recommendation

Do not truncate the content of `git show`. If a limit is needed to protect the UI, return an explicit "file too large" error so the diff view can show a message. VS Code uses `diffEditor.maxFileSize` (50 MB) and `diffEditor.maxComputationTime` (5 s), and reports when it stops early instead of showing a wrong diff.
