# 16: Visual differences in the default themes

- **Severity:** P3 (polish); the theme colors are already wired up (PR #468)
- **Owner:** diff-view (`RenderCss`, `DiffCss`), Lvce default theme

Measured with `scripts/styles.js` on `small/greeter.ts` in each editor's default dark theme. See the [close-up](../screenshots/styles/closeup-default-theme.png) and [`../data/styles/`](../data/styles/).

| Part                    | VS Code (default dark theme)                                                 | Lvce Editor (default theme)                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Font                    | Droid Sans Mono 14 px, line height 19 px, ligatures off                      | Fira Code 15 px, line height 20 px, letter spacing 0.5 px                                                        |
| Inserted line           | `rgba(52,125,57,.15)`                                                        | `rgba(46,160,67,.22)`                                                                                            |
| Deleted line            | `rgba(201,60,55,.15)`                                                        | `rgba(248,81,73,.20)`                                                                                            |
| Inserted characters     | `rgba(87,171,90,.30)`                                                        | `rgba(46,160,67,.45)`                                                                                            |
| Filler rows             | diagonal hatching `rgba(204,204,204,.2)`                                     | diagonal hatching plus a faint tint; similar                                                                     |
| Gutter of changed lines | neutral background; `+`/`−` as an 11 px grey icon in a separate 16 px column | line number cell tinted green/red, 2 px colored left border, green/red number, `+`/`−` right next to it at 15 px |
| Line numbers            | `rgb(133,136,137)`                                                           | `rgb(188,190,190)`: brighter                                                                                     |
| Hunk actions            | revert arrow and stage button between the two editors, shown on hover        | Revert Block and Stage Block buttons inside the changed rows, shown on hover                                     |
| Sash                    | invisible until hover                                                        | 1 px line                                                                                                        |

The differences in color and font partly come from the default themes and editor defaults. With `editor.fontSize: 18` and `editor.lineHeight: 28` Lvce uses 18 px / 28 px rows like VS Code (PR #452).

High contrast: [screenshot](../screenshots/behaviors/theme-high-contrast--1-high-contrast.png).

## Recommendation

Use neutral gutters with a small `+`/`−` column, dimmer line numbers, and move the hunk actions next to the change (between the panes in side-by-side mode) like VS Code. Use `diffEditor.*` colors with VS Code's default alphas when a theme doesn't define them.
