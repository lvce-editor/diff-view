# 13: An open diff doesn't update when the file or the index changes

- **Severity:** P2
- **Owner:** diff-view (file watching / reload), source-control-view

## VS Code

- A line appended to the file on disk appears in the open diff within 4 s.
- After `git add` from a terminal, the Working Tree diff of the now-staged file updates to show no changes.

## Lvce Editor

Neither updates. The diff keeps showing the old content and the 12 changed rows until it's reopened.

## Recommendation

Watch the working-tree file (and the git index for the left side) and reload the diff, keeping the scroll position, when either changes and the modified side has no unsaved edits.
