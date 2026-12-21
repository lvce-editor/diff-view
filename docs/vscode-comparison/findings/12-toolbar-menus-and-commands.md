# 12: Toolbar, "More Actions" and command palette

- **Severity:** P2
- **Owner:** diff-view (`GetDiffEditorActionsDom`, `GetMenuEntries`, command registration)

|                              | VS Code                                                                                                                                                                                                                   | Lvce Editor                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Title toolbar                | Open File, Previous Change, Next Change, Show Leading/Trailing Whitespace Differences, Toggle Collapse Unchanged Regions, Split Editor Right, More Actions…                                                               | Open File, Swap Sides, Collapse unchanged regions, Show whitespace, Switch to Inline/Side by side                             |
| More Actions menu            | Diff View ▸ (inline/side, …), Show Moved Code Blocks, Open Accessible Diff Viewer, Stage Changes, Stage / Revert Selected Ranges, editor group actions                                                                    | no "More Actions" button                                                                                                      |
| Context menu (modified side) | language actions (Go to Definition, Rename, …), Stage / Revert Selected Ranges, Cut, Copy, Paste, Command Palette                                                                                                         | Open File, Cut, Copy, Paste, Stage / Revert Selected Ranges, Toggle Inline View, Show Leading/Trailing Whitespace Differences |
| Command palette, "diff"      | Accessible Diff Viewer: Next/Previous Difference, Diff Editor: Collapse All / Show All Unchanged Regions, Revert, Switch Side, Compare: Toggle Inline View, File: Compare Active File with …, Git: Close All Diff Editors | "No Results"                                                                                                                  |

Lvce has two useful actions VS Code doesn't put in the toolbar (Swap Sides, a direct layout switch). The context menu already has VS Code's diff-specific entries.

## Recommendation

Add Previous/Next Change buttons ([08](08-change-navigation-and-accessible-diff.md)), name the whitespace button like VS Code, add a "More Actions" menu, and register the diff commands in the command palette (toggle inline view, collapse/show unchanged regions, next/previous change, swap sides, compare active file with saved / clipboard).
