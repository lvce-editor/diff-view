# 11: Collapsed regions can't be expanded one at a time

- **Severity:** P2
- **Owner:** diff-view (`CollapseUnchangedRows`, `GetVisibleLinesState`)

## VS Code

"Toggle Collapse Unchanged Regions" hides unchanged lines except 3 lines of context around each change. Each hidden region shows "13 hidden lines" with buttons to show 20 more lines above or below, or the whole region; the header region above the first change is collapsed too ("6 hidden lines"). The command palette also offers "Diff Editor: Show All Unchanged Regions" and "Collapse All Unchanged Regions".

## Lvce Editor

Collapsing works and the labels and context match ("13 hidden lines", 3 lines around each change). But the only control is the global toggle: clicking a region does nothing, and there's no command to expand one.

![collapsed](../screenshots/behaviors/collapse-unchanged--1-collapsed.png)

## Recommendation

Make the hidden-region row interactive (expand all / 20 lines up / 20 lines down) and keep the expanded state per region until the toggle is pressed again.
