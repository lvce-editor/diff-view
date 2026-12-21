# 07: Binary files are diffed as text

- **Severity:** P1
- **Owner:** source-control-view / diff-view

## VS Code

`binary.png (Working Tree)` opens the image preview for both sides: the old and the new image next to each other.

## Lvce Editor

The left side shows the PNG bytes as text (`� SUB IH`), the right side a broken image with the file path as alt text.

![binary](../screenshots/matrix/edge__edge__binary.png--open.png)

## Recommendation

Detect binary content (a NUL byte in the first 8 KB, as git does) on either side and show a notice instead of a text diff. Images could be shown side by side later.
