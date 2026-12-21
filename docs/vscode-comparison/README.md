# Diff view: Lvce Editor compared with VS Code (second comparison)

This folder compares the Lvce Editor diff view with VS Code's diff editor, with the goal of making Lvce's diff view look and behave as much like VS Code's as possible. It replaces the first comparison (PR #438: 21 findings, Lvce 0.129.23). Most of those findings have been fixed since (see [What changed since the first comparison](#what-changed-since-the-first-comparison)). This run tests the current main branches and covers much more:

- 49 fixture files (50 diffs) instead of 22, including staged changes, a rename, a binary file, a BOM, bidi text, tabs, minified code and 6 more languages
- 40 behavior scenarios instead of 8: navigation, find, go to line, copy, context menus, word wrap, multiple cursors, typing speed, live updates, reopening, accessibility and more
- a line-by-line and character-by-character comparison with VS Code's own diff algorithm for every fixture
- computed styles of each part of the diff
- memory, scroll frame times and typing latency, 3 runs each

Contents:

- [Findings](#findings): one file per difference in [`findings/`](findings/), with severity, owner and a recommendation
- [Fixture matrix](matrix.md): screenshots of both editors for every fixture, plus the line and character comparison table
- [Behavior screenshots](screenshots/behaviors/): one paired image per step of each scenario
- [Memory and performance](#memory-and-performance)
- [How to reproduce](#how-to-reproduce)

## Tested versions and environment

| Application         | Version                                                                                                                                                                                                                                  | Source                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Lvce Editor         | 0.130.0 (Electron 45.6.1) with three parts replaced by current main builds: diff-view `119ed61664f8` (3.42.0 + 33 commits), source-control-view `0aab5ae5e313`, git extension `5996dcf27623` (5.50.0). diff-worker is the bundled 3.4.0. | the `lvce-v0.130.0_amd64.deb` release, extracted with `dpkg-deb -x`, then patched (see [How to reproduce](#how-to-reproduce)) |
| VS Code             | 1.151.1 (commit `5333c1dd`)                                                                                                                                                                                                              | `@vscode/test-electron`                                                                                                       |
| Reference algorithm | monaco-editor 0.58.0 `DefaultLinesDiffComputer`, the algorithm VS Code's diff editor uses                                                                                                                                                | npm                                                                                                                           |

The main builds were used because the 0.130.0 release still has the source-control and git bugs from the first comparison, which main fixes. With them, a diff opens for the clicked file, the HEAD version keeps its final newline and isn't truncated, and deleted files open.

- Linux x64, Xvfb display (`xvfb-run-safe -s '-screen 0 1600x1000x24' --wm`), windows at 1600 × 1000.
- Every launch used a fresh temporary profile (separate `XDG_*` directories and `--user-data-dir`), driven by Playwright's Electron support.
- Both editors ran with **default settings and themes**. In VS Code only noise unrelated to diffs was turned off: welcome page, workspace trust, telemetry, AI and chat UI, extension recommendations and TS/JS validation. See `vscodeBaseSettings` in [`scripts/lib/launch.js`](scripts/lib/launch.js).
- Diffs were opened the way a user opens them: by clicking the file under "Changes" or "Staged Changes" in the **Source Control** view.
- The scenarios pause 500 ms after each click in both editors, so that keystrokes don't race focus changes.

## Coverage

Two git repositories, created by [`scripts/generate-fixtures.js`](scripts/generate-fixtures.js):

- **files** (21 fixtures): 7 small (TypeScript, Python, JSON, CSS, Markdown, Go, Rust), 6 more languages (HTML, YAML, shell, Java, C++, SQL), 4 medium (about 500 lines: TypeScript, Python, Go, JSON) and 4 large (TypeScript 10k and 30k lines, Python 10k, JSON 20k).
- **edge** (28 files, 29 diffs): whitespace-only, long lines, removed final newline, CRLF, mixed line endings, Unicode, bidi and combining characters, BOM, moved block, deleted file, untracked added file, empty → content, content → empty, only insertions, only deletions, first and last line, 15 hunks, a change at line 1950 of 2000, word changes, re-indentation, split and joined lines, tabs, trailing whitespace, no final newline on either side, minified JavaScript, a binary PNG, a staged rename, and a file with both staged and unstaged changes, opened from both "Staged Changes" and "Changes".

For each fixture there's a screenshot right after opening, side-by-side and inline screenshots, scrolled screenshots for long files, and the rendered rows of both modes, extracted by scrolling through the whole diff (files up to 2,500 lines). The extracted rows were compared with the reference algorithm; see the table in [matrix.md](matrix.md#line-and-character-comparison). VS Code's rendering matches the algorithm for 42 of the 43 fixtures it shows as a diff, which confirms the reference.

The 40 behavior scenarios are in [`scripts/behaviors.js`](scripts/behaviors.js). Their notes are in [`data/behaviors/`](data/behaviors/) and their paired screenshots in [`screenshots/behaviors/`](screenshots/behaviors/).

## Findings

Severity: **P0** wrong content or lost input; **P1** major behavior gap; **P2** visible difference or missing secondary feature; **P3** polish.

| #   | Finding                                                                                                                      | Severity | Owner                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------ |
| 01  | [Side by side shows rows of two different alignments (lines appear twice)](findings/01-side-by-side-mixes-two-alignments.md) | P0       | diff-view                      |
| 02  | [Inline mode shows a different, coarser diff than side by side](findings/02-inline-mode-uses-a-coarser-diff.md)              | P0       | diff-view                      |
| 03  | [Keystrokes are dropped when typing quickly, in the text and in the search box](findings/03-keystrokes-dropped.md)           | P0       | diff-view                      |
| 04  | [Whitespace changes are always shown; "Show whitespace" has no effect](findings/04-whitespace-handling.md)                   | P1       | diff-worker, diff-view         |
| 05  | [Character highlights are scattered single characters instead of words](findings/05-character-highlights.md)                 | P1       | diff-worker                    |
| 06  | [Staged changes and renames are compared with the wrong version](findings/06-staged-and-renamed-files.md)                    | P1       | source-control-view, git       |
| 07  | [Binary files are diffed as text](findings/07-binary-files.md)                                                               | P1       | source-control-view, diff-view |
| 08  | [No way to jump between changes; no accessible diff viewer](findings/08-change-navigation-and-accessible-diff.md)            | P1       | diff-view                      |
| 09  | [Common editor keys and commands don't work in the diff](findings/09-editor-keyboard-commands.md)                            | P1       | diff-view                      |
| 19  | [Typing gets slow in large files (200 ms per key at 10,000 lines)](findings/19-typing-latency-in-large-files.md)             | P1       | diff-view                      |
| 10  | [Copy drops empty lines and mixes deleted lines into inline copies](findings/10-copy.md)                                     | P1       | diff-view                      |
| 11  | [Collapsed regions can't be expanded one at a time](findings/11-collapse-unchanged-regions.md)                               | P2       | diff-view                      |
| 12  | [Toolbar, "More Actions" and command palette](findings/12-toolbar-menus-and-commands.md)                                     | P2       | diff-view                      |
| 13  | [An open diff doesn't update when the file or the index changes](findings/13-live-updates.md)                                | P2       | diff-view                      |
| 14  | [Scrolling and layout details](findings/14-scrolling-and-layout.md)                                                          | P2       | diff-view                      |
| 15  | [Tab titles and tooltips](findings/15-tabs-and-titles.md)                                                                    | P2       | diff-view, source-control-view |
| 17  | [Accessibility](findings/17-accessibility.md)                                                                                | P2       | diff-view                      |
| 16  | [Visual differences in the default themes](findings/16-visual-defaults.md)                                                   | P3       | diff-view                      |
| 18  | [Smaller edge cases (BOM, empty sides)](findings/18-small-edge-cases.md)                                                     | P3       | diff-view, diff-worker         |

### Already on par with VS Code

These were checked and behave like VS Code. Most were fixed after the first comparison.

- In side-by-side mode the line diff is identical to VS Code's for 35 of the 45 extracted fixtures, counting whitespace as a change ([04](findings/04-whitespace-handling.md)). That includes Unicode, bidi text, tabs, mixed line endings, long lines, minified code and the 15-hunk file. The other 10 are covered by findings [01](findings/01-side-by-side-mixes-two-alignments.md) (moved block), [06](findings/06-staged-and-renamed-files.md) (3 staged diffs) and [18](findings/18-small-edge-cases.md) (BOM, 4 files with an empty side). `medium/data.json` differs by a re-indentation ([04](findings/04-whitespace-handling.md)) and by putting a deleted block at a different one of two equally valid positions.
- Diffs open side by side and switch to inline below a 900 px diff width, like VS Code.
- Vertical scrolling stays in sync between the panes. Clicking the scroll bar at a change marker jumps there.
- Revert Block and Stage Block appear on hover and work (`git diff --cached` shows the staged block).
- Editing the modified side shows a dirty indicator on the tab, and Ctrl+S saves the file.
- Find (Ctrl+F) counts matches ("1 of 2") and Enter goes to the next one, as long as the keys aren't typed too fast ([03](findings/03-keystrokes-dropped.md)).
- Collapse unchanged regions keeps 3 lines of context and labels regions "13 hidden lines".
- `editor.fontSize` and `editor.lineHeight` apply (18 px font in 28 px rows in both).
- The context menu has VS Code's diff entries (Stage / Revert Selected Ranges, Toggle Inline View, Show Leading/Trailing Whitespace Differences).
- Lvce also has two things VS Code lacks: a notice when only line endings differ, and Swap Sides.

### Suggested order

1. [01](findings/01-side-by-side-mixes-two-alignments.md) and [02](findings/02-inline-mode-uses-a-coarser-diff.md): build both modes from one list of hunks. Navigation, copy and collapsing depend on it.
2. [03](findings/03-keystrokes-dropped.md) and [19](findings/19-typing-latency-in-large-files.md): no lost keystrokes, and fast typing in large files.
3. [06](findings/06-staged-and-renamed-files.md), [07](findings/07-binary-files.md), [04](findings/04-whitespace-handling.md): show the right content (index version, rename source, binary notice, whitespace ignored by default). For 04, diff-worker main already has `ignoreTrimWhitespace` (#46); it needs a release.
4. [08](findings/08-change-navigation-and-accessible-diff.md), [09](findings/09-editor-keyboard-commands.md), [10](findings/10-copy.md): navigation and editor basics.
5. [05](findings/05-character-highlights.md): VS Code's character refinement.
6. The rest: [13](findings/13-live-updates.md), [11](findings/11-collapse-unchanged-regions.md), [12](findings/12-toolbar-menus-and-commands.md), [14](findings/14-scrolling-and-layout.md), [15](findings/15-tabs-and-titles.md), [17](findings/17-accessibility.md), [16](findings/16-visual-defaults.md), [18](findings/18-small-edge-cases.md).

## What changed since the first comparison

| First comparison                                                      | Now                                                                                                                                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01 Side by side cuts off the last rows                                | fixed (#476)                                                                                                                                                                                |
| 02 HEAD loses its final newline; 03 HEAD truncated at 500k characters | fixed in git extension 5.50.0                                                                                                                                                               |
| 18 Source Control opens the wrong diff; 17 deleted files open nothing | fixed in source-control-view main                                                                                                                                                           |
| 04 Diffs always open inline                                           | fixed (#450, #467)                                                                                                                                                                          |
| 05 Line diff quality; modes disagree                                  | side by side now matches VS Code; inline still differs ([02](findings/02-inline-mode-uses-a-coarser-diff.md)); a new alignment bug ([01](findings/01-side-by-side-mixes-two-alignments.md)) |
| 06 Inline mode presentation                                           | improved (#464, #466, #471); no caret in inline mode ([09](findings/09-editor-keyboard-commands.md))                                                                                        |
| 07 Character-level highlights                                         | added (#457, #466), but by character rather than by word ([05](findings/05-character-highlights.md))                                                                                        |
| 08 "Show whitespace" does nothing                                     | still open ([04](findings/04-whitespace-handling.md))                                                                                                                                       |
| 09 CRLF changes mark every line                                       | fixed (#459, #472)                                                                                                                                                                          |
| 10 Next/previous change is a no-op                                    | commands exist (#470), but no keys or buttons ([08](findings/08-change-navigation-and-accessible-diff.md))                                                                                  |
| 11 No collapse unchanged regions                                      | added (#444); no per-region expand ([11](findings/11-collapse-unchanged-regions.md))                                                                                                        |
| 12 Toolbar overlays the text                                          | fixed (#473)                                                                                                                                                                                |
| 13 Gutter indicators and hunk actions                                 | added (#445, #456); position and style differ ([16](findings/16-visual-defaults.md))                                                                                                        |
| 14 Colors are not theme colors                                        | fixed (#468)                                                                                                                                                                                |
| 15 Typography hard-coded                                              | fixed (#452)                                                                                                                                                                                |
| 16 Scroll bar, overview ruler, initial position                       | mostly fixed (#451, #460); details in [14](findings/14-scrolling-and-layout.md)                                                                                                             |
| 19 Ctrl+F types into the file                                         | fixed (#446, #448)                                                                                                                                                                          |
| 20 Typing loses keystrokes                                            | improved (#453); still loses keys at 20 ms per key ([03](findings/03-keystrokes-dropped.md))                                                                                                |
| 21 Context menu                                                       | improved (#463); see [12](findings/12-toolbar-menus-and-commands.md)                                                                                                                        |

## Memory and performance

All values are medians of 3 runs (2 for VS Code's `records.json` and `huge.ts`, where one run timed out before opening the diff), measured with [`scripts/measure.js`](scripts/measure.js) on a fresh profile. Memory is the PSS of the whole process tree (`/proc/<pid>/smaps_rollup`), so shared pages aren't counted twice.

| Fixture                          | Editor  | Idle     | Diff open | After scrolling | After 10 close/reopen cycles | Time to first row | Scroll fps (p95 frame) | Typing latency |
| -------------------------------- | ------- | -------- | --------- | --------------- | ---------------------------- | ----------------- | ---------------------- | -------------- |
| `small/greeter.ts`               | Lvce    | 473 MiB  | 495 MiB   | 492 MiB         | 465 MiB                      | 239 ms            | 60 (16.7 ms)           | 28 ms          |
|                                  | VS Code | 1040 MiB | 1333 MiB  | 1331 MiB        | 1059 MiB                     | 387 ms            | 60 (16.7 ms)           | not detected¹  |
| `medium/service.ts` (500 lines)  | Lvce    | 478 MiB  | 515 MiB   | 633 MiB         | 484 MiB                      | 246 ms            | 59 (16.7 ms)           | 36 ms          |
|                                  | VS Code | 1031 MiB | 1402 MiB  | 1450 MiB        | 1142 MiB                     | 780 ms            | 59 (16.7 ms)           | 19 ms          |
| `large/renderer.ts` (10k lines)  | Lvce    | 478 MiB  | 577 MiB   | 695 MiB         | 531 MiB                      | 615 ms            | 59 (16.7 ms)           | **198 ms**     |
|                                  | VS Code | 1011 MiB | 1450 MiB  | 1517 MiB        | 1212 MiB                     | 1025 ms           | 59 (16.8 ms)           | 25 ms          |
| `large/records.json` (20k lines) | Lvce    | 476 MiB  | 624 MiB   | 763 MiB         | 556 MiB                      | 604 ms            | 59 (16.7 ms)           | **201 ms**     |
|                                  | VS Code | 1081 MiB | 1115 MiB  | 1111 MiB        | 928 MiB                      | 1570 ms           | 45 (50 ms)             | 36 ms          |
| `large/huge.ts` (30k lines)      | Lvce    | 475 MiB  | 656 MiB   | 785 MiB         | 628 MiB                      | 1099 ms           | 59 (16.7 ms)           | **> 250 ms**   |
|                                  | VS Code | 1079 MiB | 1466 MiB  | 1527 MiB        | 1314 MiB                     | 3100 ms           | 38 (58 ms)             | 60 ms          |

¹ The typing observer saw no DOM change in VS Code for this file; the `typing-speed` scenario shows that every key arrives.

Observations:

- Lvce Editor uses less than half of VS Code's memory, both idle (≈ 475 MiB vs ≈ 1040 MiB) and with a diff open. VS Code's numbers include its extension host and the TypeScript or JSON language server that starts when the file opens; Lvce starts neither for these files.
- Lvce opens diffs faster (240 ms vs 390–780 ms for small and medium files, 1.1 s vs 3.1 s for `huge.ts`), and scrolls at 59–60 fps even for 30,000 lines, where VS Code drops to about 40 fps with frames over 50 ms.
- Memory grows while scrolling in Lvce (+118 to +139 MiB for the large files) and doesn't return fully after closing: after 10 close/reopen cycles `huge.ts` still holds 153 MiB more than idle, `renderer.ts` 53 MiB. VS Code also holds more than idle after the cycles for the TypeScript files (+111 to +235 MiB). These runs don't show whether that is a leak or a cache.
- Typing is where Lvce falls behind: latency grows with the file size, from 28 ms to about 200 ms at 10,000–20,000 lines and more than 250 ms at 30,000 lines, while VS Code stays at 20–60 ms ([finding 19](findings/19-typing-latency-in-large-files.md)).

The raw data is in [`data/measure/`](data/measure/).

## How to reproduce

```sh
# 1. tools and applications, in a scratch directory outside the repository
mkdir scratch && cd scratch
npm init -y && npm i playwright @vscode/test-electron monaco-editor@0.58.0
node -e "require('@vscode/test-electron').downloadAndUnzipVSCode({ version: '1.151.1', cachePath: process.cwd() + '/vscode-test' }).then(console.log)"
gh release download v0.130.0 -R lvce-editor/lvce-editor -p 'lvce-v0.130.0_amd64.deb'
dpkg-deb -x lvce-v0.130.0_amd64.deb lvce

# 2. replace diff-view, source-control-worker and the git extension with builds of their main branches
#    (build each repository first: npm ci && npm run build)
ST=lvce/usr/lib/lvce/resources/app/static/e227df6
cp <diff-view>/.tmp/dist/dist/diffViewWorkerMain.js $ST/packages/diff-view/dist/
rm -rf $ST/packages/source-control-worker/dist && cp -r <source-control-view>/.tmp/dist/dist $ST/packages/source-control-worker/dist
rm -rf $ST/extensions/builtin.git && cp -r <git>/dist $ST/extensions/builtin.git

# 3. fixtures and the reference diff
S=<repo>/docs/vscode-comparison/scripts
node $S/generate-fixtures.js "$PWD/repos"
node $S/reference-diff.js out/reference.json

# 4. captures, one Electron job at a time (run from the scratch directory so that `playwright` resolves)
LVCE="$PWD/lvce/usr/lib/lvce/lvce"
CODE="$PWD/vscode-test/vscode-linux-x64-1.151.1/code"
run() { xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node "$@"; }
for ed in vscode lvce; do
  [ $ed = lvce ] && exe=$LVCE || exe=$CODE
  run $S/capture.js   --editor $ed --exe "$exe" --repos "$PWD/repos" --out out/static-$ed --extract
  run $S/behaviors.js --editor $ed --exe "$exe" --repos "$PWD/repos" --out out/behaviors-$ed
  run $S/styles.js    --editor $ed --exe "$exe" --repos "$PWD/repos" --out out/styles-$ed
  run $S/measure.js   --editor $ed --exe "$exe" --repos "$PWD/repos" --out out/measure-$ed
done

# 5. comparison table and paired images (needs Pillow)
node $S/compare-diffs.js out/reference.json out/static-vscode/results.json out/static-lvce/results.json out/compare.json out/compare.md
python3 -I $S/compose-screenshots.py out <repo>/docs/vscode-comparison/screenshots "VS Code 1.151.1" "Lvce Editor 0.130.0 + diff-view main"
```

Notes:

- `xvfb-run-safe` is a wrapper around `xvfb-run` that cleans up its display; `xvfb-run -a` works too. Run one Electron job at a time. Two `xvfb-run` calls started at the same moment can race on the X authority file.
- Lvce remembers the side-by-side / inline choice (`diffEditor.renderSideBySide`), so within one run a diff can open in the mode the previous one ended in. `capture.js` sets the mode before each screenshot.
- If a Source Control click hits a neighbouring row, set `LVCE_CLICK_OFFSETS` (pixels, comma-separated) or `LVCE_RELAUNCH=1`. Neither was needed with the main builds.
- `reference-diff.js` reads the fixture contents from `generate-fixtures.js`, so it needs no repository path.
- The raw results are in [`data/`](data/): per-fixture results with the time to the first row (`data/results/`; the extracted rows are left out, `compare.json` has the comparison), behavior notes (`data/behaviors/`), computed styles (`data/styles/`) and measurements (`data/measure/`).
