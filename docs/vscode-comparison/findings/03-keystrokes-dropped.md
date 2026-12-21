# 03: Keystrokes are dropped when typing quickly, in the text and in the search box

- **Severity:** P0 (data loss while editing)
- **Owner:** diff-view (`HandleBeforeInput`, `ApplyEditInput`, input focus handling)

## Measurement

Scenario `typing-speed`: click at the end of an unchanged line, type 40 characters at a fixed interval, read the line back.

| Interval per key | VS Code | Lvce Editor                         |
| ---------------- | ------- | ----------------------------------- |
| 100 ms           | 40 / 40 | 40 / 40                             |
| 50 ms            | 40 / 40 | 40 / 40                             |
| 20 ms            | 40 / 40 | 23 / 40 (`abdeghjkmnqrtux03478ABD`) |
| 5 ms             | 40 / 40 | 14 / 40 (`abcglmpux17BCD`)          |

20 ms per key is about 600 characters per minute: fast typing, or paste-like input from tools.

The search box loses keys the same way. Typing `weight * 2` at 30 ms per key left `wegt * 2` in the box and found no matches. Typed at 150 ms per key, the same search finds "1 of 2" and Enter goes to the second match, so search itself works.

![search box with dropped keys](../screenshots/behaviors/find--1-find.png)

In the `edit-typing` scenario the Enter after End was lost, so the new text replaced the empty line instead of opening a new one. In a first run without a pause after the click, Ctrl+F followed by the search text typed the text into the file instead of the search box; the scenarios now wait 500 ms after each click in both editors.

PR #453 ("keep every keystroke when typing quickly") is included in the tested build, so this is a remaining case or a regression.

## Recommendation

Apply input events in order without dropping any while an earlier edit is still being processed (queue them in the worker, or read the textarea's value rather than individual events). Add e2e tests that type 40+ characters at 5 ms and 20 ms per key into the text and into the search box and expect every character.
