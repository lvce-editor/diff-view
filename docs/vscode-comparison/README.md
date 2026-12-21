# Diff view: Lvce Editor compared with VS Code

This folder compares how the Lvce Editor diff view looks and behaves with the VS Code diff editor. It lists the differences, with screenshots and pointers into the code, so they can be worked on one by one. The goal is for Lvce's diff view to look and behave like VS Code's while using less memory.

- [Findings](#findings): one file per difference in [`findings/`](findings/), with severity, owner repository and a recommendation
- [Screenshot matrix](matrix.md): VS Code and Lvce side by side for every fixture, in both modes, plus behavior scenarios
- [Memory and performance](#memory-and-performance)
- [How to reproduce](#how-to-reproduce)

## Tested versions and environment

| Application | Version                                                              | Source                                                                                                       |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Lvce Editor | 0.129.23 (Electron 45.6.1), bundling `@lvce-editor/diff-view` 3.41.0 | `lvce-v0.129.23_amd64.deb` from the GitHub release, extracted with `dpkg-deb -x` (sha256 `f233c226…1060195`) |
| VS Code     | 1.151.0 (commit `286f582d285a`)                                      | `@vscode/test-electron` `downloadAndUnzipVSCode({ version: 'stable' })`                                      |

- Linux x64, isolated Xvfb display (`xvfb-run-safe -s '-screen 0 1600x1000x24' --wm`), with the windows set to 1600×1000.
- Each application ran with a fresh temporary profile (separate `XDG_*` directories and `--user-data-dir`), driven by Playwright's Electron support.
- Both editors used their **default settings and themes**. VS Code only had noise unrelated to diffs turned off: welcome page, workspace trust, telemetry, AI and chat UI, extension recommendations, and TS/JS validation squiggles. See `vscodeSettings` in [`scripts/capture.js`](scripts/capture.js).
- Diffs were opened the way a user opens them: by clicking the changed file in the **Source Control** view of a git repository whose working tree modifies the committed files. That route goes through each editor's git integration (see findings [02](findings/02-final-newline-stripped-from-head.md), [03](findings/03-head-content-truncated-at-500k.md), [04](findings/04-diff-mode-choice-and-responsiveness.md), [17](findings/17-deleted-and-added-files.md) and [18](findings/18-source-control-click-hit-testing.md)).
- Code was read at diff-view `1966ecc4f9c3` (two lint-only commits after v3.41.0), diff-worker `260cd3f70690`, git `eb824df2efcb` and source-control-view `bf2fdbfd1411`.

## Coverage

22 fixture files: 7 small (TypeScript, Python, JSON, CSS, Markdown, Go, Rust), 4 medium (about 500 lines: TypeScript, Python, Go, JSON), 4 large (TypeScript 10k and 30k lines, Python 10k, JSON 20k) and 7 edge cases (whitespace-only, long lines, removed final newline, CRLF, Unicode, moved block, deleted file). Each was captured in **side-by-side and inline** mode in both editors (88 paired captures, plus scrolled captures for medium and large files). Eight interactive scenarios were also captured: whitespace toggle, change navigation, collapse unchanged regions, narrow window, editing, find, a file larger than 500 KB and the context menu. See [matrix.md](matrix.md).

## Findings

Severity: **P0** wrong or missing content; **P1** major behavior gap or difference; **P2** visible difference or missing secondary feature; **P3** polish.

| #   | Finding                                                                                                      | Severity | Owner                          |
| --- | ------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------ |
| 01  | [Side-by-side mode cuts off the last rows of the file](findings/01-side-by-side-drops-last-rows.md)          | P0       | diff-view                      |
| 02  | [The HEAD version loses its final newline](findings/02-final-newline-stripped-from-head.md)                  | P0       | git                            |
| 03  | [The HEAD version is truncated after 500,000 characters](findings/03-head-content-truncated-at-500k.md)      | P0       | git                            |
| 18  | [Source Control opens the wrong diff](findings/18-source-control-click-hit-testing.md)                       | P0       | source-control-view            |
| 04  | [Diffs always open inline; mode does not adapt to width](findings/04-diff-mode-choice-and-responsiveness.md) | P1       | source-control-view, diff-view |
| 05  | [Line diff quality; modes disagree](findings/05-diff-algorithm-quality.md)                                   | P1       | diff-worker, diff-view         |
| 06  | [Inline mode presentation](findings/06-inline-mode-presentation.md)                                          | P1       | diff-view                      |
| 08  | [Whitespace handling ("Show whitespace" does nothing)](findings/08-whitespace-handling.md)                   | P1       | diff-view, diff-worker         |
| 09  | [CRLF and LF changes mark every line](findings/09-line-endings.md)                                           | P1       | diff-view                      |
| 10  | [Next/previous change is a no-op](findings/10-change-navigation.md)                                          | P1       | diff-view                      |
| 17  | [Clicking a deleted file opens nothing](findings/17-deleted-and-added-files.md)                              | P1       | source-control-view            |
| 19  | [Ctrl+F types into the file instead of opening find](findings/19-find-in-diff.md)                            | P1       | diff-view                      |
| 20  | [Typing in the diff loses keystrokes](findings/20-editing-in-the-diff.md)                                    | P1       | diff-view                      |
| 07  | [Character-level highlights](findings/07-character-level-highlights.md)                                      | P2       | diff-view                      |
| 11  | [No "collapse unchanged regions"](findings/11-collapse-unchanged-regions.md)                                 | P2       | diff-view                      |
| 12  | [Toolbar and actions overlay the text](findings/12-toolbar-and-actions.md)                                   | P2       | diff-view                      |
| 13  | [Gutter indicators and hunk actions](findings/13-gutter-indicators-and-hunk-actions.md)                      | P2       | diff-view                      |
| 14  | [Colors are not theme colors](findings/14-theming-and-colors.md)                                             | P2       | diff-view                      |
| 15  | [Typography and settings are hard-coded](findings/15-typography-and-settings.md)                             | P2       | diff-view                      |
| 16  | [Scroll bar, overview ruler, initial position](findings/16-scroll-bar-and-overview-ruler.md)                 | P2       | diff-view                      |
| 21  | [Context menu](findings/21-context-menu.md)                                                                  | P3       | diff-view                      |

What already works well in Lvce: syntax highlighting inside diffs for all tested languages, aligned filler rows, synchronized vertical scrolling, change markers in the scroll bar, correct grapheme handling for CJK and emoji, a resizable split, live re-diffing while typing in the right pane, and fast first render for small and medium files (see below).

### Suggested order of work

1. Correctness: [01](findings/01-side-by-side-drops-last-rows.md), [02](findings/02-final-newline-stripped-from-head.md), [03](findings/03-head-content-truncated-at-500k.md), [18](findings/18-source-control-click-hit-testing.md), [09](findings/09-line-endings.md) and the key handling in [19](findings/19-find-in-diff.md)/[20](findings/20-editing-in-the-diff.md). These are small, local fixes.
2. One diff engine in diff-worker that returns hunks plus character ranges for both modes, with VS Code-like heuristics and an ignore-trim-whitespace option ([05](findings/05-diff-algorithm-quality.md), [08](findings/08-whitespace-handling.md), [07](findings/07-character-level-highlights.md)).
3. Navigation and layout: reveal the first change, next/previous change, side by side by default with responsive inline below 900 px, and a title-bar toolbar ([10](findings/10-change-navigation.md), [16](findings/16-scroll-bar-and-overview-ruler.md), [04](findings/04-diff-mode-choice-and-responsiveness.md), [12](findings/12-toolbar-and-actions.md)).
4. Inline presentation and visuals: gutter indicators, theme colors and editor font settings ([06](findings/06-inline-mode-presentation.md), [13](findings/13-gutter-indicators-and-hunk-actions.md), [14](findings/14-theming-and-colors.md), [15](findings/15-typography-and-settings.md)).
5. Features: collapse unchanged regions, hunk stage/revert, find and context menu ([11](findings/11-collapse-unchanged-regions.md), [21](findings/21-context-menu.md)).

## Memory and performance

Measured with `scripts/capture.js --memory`: every row is a fresh launch of the editor with an isolated profile, Source Control opened, and the diff opened from the Source Control view in side-by-side mode. Memory is the PSS (proportional set size, so shared pages are not counted twice) summed over the whole Electron process tree from `/proc/<pid>/smaps_rollup`:

- **Baseline**: 3 s after the Source Control view is visible, before any diff is open.
- **After open**: 5 s after the diff is shown.
- **After scrolling**: after 20 mouse-wheel scrolls of 4000 px through the diff, plus 3 s.
- **First row**: time from the click in Source Control until the first diff row is in the DOM. For Lvce Editor this is measured in inline mode, because the diff always opens inline first (see [finding 04](findings/04-diff-mode-choice-and-responsiveness.md)). The memory columns are taken after switching to side by side.

Values are medians of 2 runs; the range of the "after open" column is shown in brackets. Machine: Linux x64, Xvfb 1600×1000.

| Editor  | Fixture              | Runs | Baseline PSS | After open           | Δ open   | After scrolling | Largest process after open | Processes (open) | First row |
| ------- | -------------------- | ---- | ------------ | -------------------- | -------- | --------------- | -------------------------- | ---------------- | --------- |
| Lvce    | `large/huge.ts`      | 2    | 473 MiB      | 629 MiB (628–631)    | +157 MiB | 538 MiB         | 292 MiB                    | 13               | 1314 ms   |
| VS Code | `large/huge.ts`      | 2    | 1042 MiB     | 1612 MiB (1570–1653) | +570 MiB | 1335 MiB        | 560 MiB                    | 14               | 1143 ms   |
| Lvce    | `large/records.json` | 2    | 473 MiB      | 646 MiB (644–648)    | +173 MiB | 549 MiB         | 308 MiB                    | 13               | 805 ms    |
| VS Code | `large/records.json` | 2    | 1035 MiB     | 1131 MiB (1128–1134) | +95 MiB  | 890 MiB         | 405 MiB                    | 12               | 790 ms    |
| Lvce    | `large/renderer.ts`  | 2    | 473 MiB      | 571 MiB (568–573)    | +98 MiB  | 522 MiB         | 237 MiB                    | 13               | 806 ms    |
| VS Code | `large/renderer.ts`  | 2    | 1062 MiB     | 1391 MiB (1375–1407) | +330 MiB | 1144 MiB        | 437 MiB                    | 14               | 976 ms    |
| Lvce    | `small/greeter.ts`   | 2    | 473 MiB      | 498 MiB (498–498)    | +25 MiB  | 453 MiB         | 168 MiB                    | 13               | 92 ms     |
| VS Code | `small/greeter.ts`   | 2    | 1050 MiB     | 1348 MiB (1310–1386) | +298 MiB | 1063 MiB        | 425 MiB                    | 14               | 586 ms    |

Observations:

- Lvce Editor uses less than half the memory of VS Code, both idle (≈ 473 MiB vs ≈ 1050 MiB) and with a large diff open (≈ 570–650 MiB vs ≈ 1130–1610 MiB).
- The memory a diff adds is also smaller in Lvce Editor for TypeScript files (+98 MiB vs +330 MiB for `renderer.ts`, +157 MiB vs +570 MiB for the 30,000-line `huge.ts`). VS Code's number includes the TypeScript language server that starts when a `.ts` file opens (the process count goes from 11 to 14). For `records.json`, where VS Code starts only the JSON language server, VS Code adds less (+95 MiB vs +173 MiB). So diff-view's own cost for a 20,000-line file is comparable to Monaco's, and Lvce Editor's advantage comes mostly from the smaller baseline. `huge.ts` is also cut at 500,000 characters on the HEAD side in Lvce Editor ([finding 03](findings/03-head-content-truncated-at-500k.md)), so Lvce Editor holds less text for that file.
- Both editors use less memory after scrolling than right after opening. In Lvce Editor, three processes exit in that time (13 → 10) and the total drops by 45–100 MiB. VS Code keeps the same number of processes and drops by 240–290 MiB. These measurements do not show what is freed.
- Time to the first row is similar for large files (0.8–1.3 s in both). For small files Lvce Editor is faster (≈ 90 ms vs ≈ 600 ms).

Caveats: the numbers come from two runs on one machine. In Lvce Editor the click in Source Control sometimes opens the wrong file first ([finding 18](findings/18-source-control-click-hit-testing.md)). The script then closes that tab and clicks again, so a wrong diff may have been open briefly before the measurement. VS Code's numbers include its extension host and language servers, which Lvce Editor does not start for these files. The raw data, with per-process numbers, is in [`data/memory/`](data/memory/).

## How to reproduce

```sh
# 1. tools and applications (in a scratch directory outside the repository)
mkdir scratch && cd scratch
npm init -y && npm i playwright @vscode/test-electron
node -e "require('@vscode/test-electron').downloadAndUnzipVSCode({ version: '1.151.0', cachePath: process.cwd() + '/vscode-test' }).then(console.log)"
gh release download v0.129.23 -R lvce-editor/lvce-editor -p 'lvce-v0.129.23_amd64.deb'
dpkg-deb -x lvce-v0.129.23_amd64.deb lvce            # no system install needed

# 2. fixtures: a git repository whose working tree modifies 22 committed files
node <repo>/docs/vscode-comparison/scripts/generate-fixtures.js "$PWD/repo"

# 3. captures (run from the scratch directory so that `playwright` resolves)
C=<repo>/docs/vscode-comparison/scripts/capture.js
LVCE="$PWD/lvce/usr/lib/lvce/lvce"
CODE="$PWD/vscode-test/vscode-linux-x64-1.151.0/code"
for mode in side inline; do
  xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node $C --editor vscode --exe "$CODE" --repo "$PWD/repo" --out out/vscode-$mode --mode $mode
  xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node $C --editor lvce --exe "$LVCE" --repo "$PWD/repo" --out out/lvce-$mode --mode $mode
done
xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node $C --behaviors --editor vscode --exe "$CODE" --repo "$PWD/repo" --out out/vscode-behaviors
xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node $C --behaviors --editor lvce --exe "$LVCE" --repo "$PWD/repo" --out out/lvce-behaviors
xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm node $C --memory --editor lvce --exe "$LVCE" --repo "$PWD/repo" --out out/memory-lvce \
  --cases small/greeter.ts,large/renderer.ts,large/records.json,large/huge.ts   # same for --editor vscode

# 4. paired report images (needs Pillow)
python3 -I <repo>/docs/vscode-comparison/scripts/compose-screenshots.py out <repo>/docs/vscode-comparison/screenshots
```

`xvfb-run-safe` is a wrapper around `xvfb-run` that cleans up its display. Plain `xvfb-run -a` works too. Lvce Editor is relaunched for each case because of [18](findings/18-source-control-click-hit-testing.md). When a click keeps opening a neighbouring file (`"diffEditor": false` in `results.json`), rerun that case with `--cases <file> --click-offsets=<px>`; this run needed `-30` for `small/inventory.py` and `-5` for `large/pipeline.py`. The raw results of this run are in [`data/`](data/): per-case results (`data/results/`, including time to the first row), behavior notes such as the text that arrived when typing (`data/behaviors/`), and per-process memory for both memory runs (`data/memory/`; `pss` and `rss` in KiB).
