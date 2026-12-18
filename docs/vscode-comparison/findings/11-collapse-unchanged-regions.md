# 11: No "collapse unchanged regions"

- **Category:** feature gap
- **Severity:** P2
- **Owner:** diff-view (new feature)

## VS Code

The editor title has a "Toggle Collapse Unchanged Regions" action (map icon). It is backed by `diffEditor.hideUnchangedRegions.enabled`, which is off by default in the normal workbench and on by default in the agents window. When enabled, unchanged runs collapse into "N hidden lines" bars with 3 context lines (`contextLineCount: 3`, `minimumLineCount: 3`). The defaults allow revealing 20 more lines at a time (`revealLineCount: 20`).

![VS Code collapsed](../screenshots/behaviors/vscode--collapse--1-collapsed.png)

## Lvce Editor

There is no equivalent. Large files with a few hunks require a lot of scrolling ([10](10-change-navigation.md) makes this worse).

## Recommendation

Add a `hideUnchangedRegions` state flag and a toolbar action. When it is enabled, build the visible row list from hunks plus context lines and insert "N hidden lines" placeholder rows with expand actions. The virtual row model (`GetVisibleInlineDiffRows`, `GetDiffRowMap`) already maps display rows to document rows, so placeholder rows fit naturally.
