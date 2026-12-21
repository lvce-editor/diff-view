# 06: Staged changes and renames are compared with the wrong version

- **Severity:** P1 (wrong content)
- **Owner:** source-control-view (which versions it opens), git extension (`getFileBefore` reads only `HEAD:<path>`)

## VS Code

- A file with staged **and** unstaged changes is listed twice. "Staged Changes" opens _HEAD ↔ index_ (tab "staged.ts (Index)"), "Changes" opens _index ↔ working tree_ (tab "staged.ts (Working Tree)").
- A staged rename (`renamed-before.ts` → `renamed-after.ts`) compares the old path in HEAD with the new path: one changed line.

## Lvce Editor

- Both entries open the same diff, _HEAD ↔ working tree_, with both changes in it. The tab title is just `staged.ts`.
- The staged rename is shown as a new file: the left side is empty and all 3 lines are inserted, because `HEAD:renamed-after.ts` doesn't exist.

![renamed](../screenshots/matrix/edge__edge__renamed-after.ts--staged--side.png)

## Recommendation

Open the index version (`git show :<path>`) for "Changes" when the file is staged, and HEAD ↔ index for "Staged Changes". For renames, use the original path from `git status --porcelain` (`R old -> new`). Add "(Index)" / "(Working Tree)" to the tab title (see [15](15-tabs-and-titles.md)).
