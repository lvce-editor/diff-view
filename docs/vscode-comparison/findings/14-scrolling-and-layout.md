# 14: Scrolling and layout details

- **Severity:** P2–P3
- **Owner:** diff-view

| Behavior                                                   | VS Code                                                  | Lvce Editor                                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Horizontal wheel over the modified side of `long-lines.ts` | both sides scroll by 50 px together                      | only the right side scrolls ([screenshot](../screenshots/behaviors/horizontal-scroll--1-horizontal.png))        |
| Double click on the sash                                   | resets the split to 50 %                                 | no effect (dragging works)                                                                                      |
| Reopen a diff after scrolling                              | restores the scroll position (43 → 42)                   | scrolls to the first change again (151 → 60)                                                                    |
| Reveal the first change on open (change at line 1950)      | first visible line 1929: about 20 lines of context above | first visible line 1947: 3 lines above                                                                          |
| Overview ruler                                             | change markers 30 px wide, viewport indicator            | change markers in two columns and a viewport indicator (PR #460); clicking a marker jumps there in both editors |
| Responsive layout                                          | switches to inline when the diff is narrower than 900 px | same breakpoint (PR #450); matches                                                                              |
| Vertical scroll sync                                       | both sides aligned                                       | both sides aligned; matches                                                                                     |

## Recommendation

Synchronize horizontal scrolling between panes, reset the split on sash double click, remember the scroll position per diff, and reveal the first change with about a third of the viewport above it like VS Code.
