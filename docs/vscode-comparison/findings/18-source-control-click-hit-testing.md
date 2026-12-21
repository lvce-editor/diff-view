# 18: Source Control opens the wrong diff (click hit-testing)

- **Category:** correctness (entry point to the diff view)
- **Severity:** P0 for the workflow; outside diff-view
- **Owner:** source-control-view: [`packages/source-control-worker/src/parts/GetIndex/GetIndex.ts`](https://github.com/lvce-editor/source-control-view/blob/bf2fdbfd1411/packages/source-control-worker/src/parts/GetIndex/GetIndex.ts)

## VS Code

Clicking a row opens that file's diff.

## Lvce Editor

`handleClickAt` computes the row from coordinates: `index = floor((eventY - y - headerHeight + deltaY) / itemHeight)`. In Lvce Editor 0.129.23 this index is about one row too high for most of the list. Clicking the middle of a row usually opens the **next** file's diff.

Clicking near the top edge of the row, or a few pixels above it, opens the intended file for most rows. Further down the list the error grows to about two rows. Measured in a 1600×1000 window with 21–22 changed files:

| clicked row (middle unless noted)                                       | opened                                                                       |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `edge/long-lines.ts`                                                    | `long-lines.ts` (first click after start)                                    |
| `large/renderer.ts`                                                     | `data.json` (next row)                                                       |
| `small/greeter.ts`                                                      | `parser.rs` (two rows further, after two clicks)                             |
| `large/pipeline.py`                                                     | `records.json` (next row; 5 px above opens `pipeline.py`)                    |
| `small/inventory.py` (3 px below its top edge, first click after start) | `server.go` (two rows further; 30 px **above** the row opens `inventory.py`) |

`headerHeight` (or `y`) probably does not match the rendered header (input box and Commit button).

`capture.js` works around this by checking the opened tab and retrying at other offsets (`--click-offsets`). `small/inventory.py` was captured with `--click-offsets=-30`, and inline `large/pipeline.py` with `--click-offsets=-5`.

## Recommendation

Use the DOM target (a row index in a `data-index` attribute, or the item's `title`) instead of coordinates. Otherwise measure the real header height after render. Add an e2e test that clicks the middle of the fifth or tenth row.
