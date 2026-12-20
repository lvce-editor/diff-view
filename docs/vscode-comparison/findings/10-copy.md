# 10: Copy drops empty lines and mixes deleted lines into inline copies

- **Severity:** P1 (copied text differs from the file)
- **Owner:** diff-view (`HandleCopy` is a no-op; copying uses the browser's DOM selection)

## VS Code

- Ctrl+A, Ctrl+C in either side copies that file's text exactly.
- In inline mode only the modified text is copied; deleted lines are decorations and aren't part of the text.

## Lvce Editor

- Ctrl+A, Ctrl+C in the original side copies `import { formatName } from './format.ts'\nexport interface Greeting {…`: the empty line 2 is missing. Every empty line is dropped.
- Drag-selecting across a change in inline mode copies deleted and inserted lines together (`const name = formatName(greeting.name)` followed by `const name = formatName(greeting.name.trim())`), also without empty lines.

## Recommendation

Implement `handleCopy` from the diff state: the selected range of the side that has the selection (the modified side in inline mode), joined with the file's line ending. Add e2e tests that compare the clipboard with the file content.
