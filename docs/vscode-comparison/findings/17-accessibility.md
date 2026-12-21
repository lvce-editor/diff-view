# 17: Accessibility

- **Severity:** P2
- **Owner:** diff-view

## VS Code

The diff area has `role="code"`, each editor a `role="textbox"` with an aria-label, hunk actions are `role="button"` with labels ("Revert Block", "Stage Block"), and F7 opens the Accessible Diff Viewer ([08](08-change-navigation-and-accessible-diff.md)) with labels like "Difference 1 of 1: original line 6, 10 lines changed, modified line 6, 12 lines changed".

## Lvce Editor

The diff has no roles or aria-labels; the only focusable element is an unlabeled `textarea`. Changed lines are marked only by color and the `+`/`−` signs, so a screen reader announces nothing about the diff.

## Recommendation

Label the input ("Diff editor, modified side, line N"), announce the hunk on navigation (`aria-live`), and give the toolbar and hunk buttons labels. Then add the accessible diff viewer.
