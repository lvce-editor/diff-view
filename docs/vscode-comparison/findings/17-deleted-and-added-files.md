# 17: Opening a deleted file from Source Control

- **Category:** behavior
- **Severity:** P1
- **Owner:** source-control-view (`HandleClickFile`); diff-view would render an empty right side

## VS Code

Clicking a deleted file (`D`) opens the HEAD version in a read-only editor titled `deleted-file.ts (Deleted)`.

![VS Code deleted file](../screenshots/matrix/edge__deleted-file.ts--side.png)

## Lvce Editor

Clicking `deleted-file.ts` in Lvce Editor 0.129.23 does nothing: no editor, diff or message. The test clicked the row at several offsets to rule out the hit-testing problem from [18](18-source-control-click-hit-testing.md). source-control-view `main` has since added a warning (`fix: warn when opening HEAD of a deleted file`, bf2fdbfd1411), which is not in this release.

## Recommendation

Open `diff://<HEAD content><->untitled://` (an empty right side, which diff-view already supports via `untitled://`) or a read-only HEAD view, as VS Code does. Add an e2e test in the source-control-view repository.
