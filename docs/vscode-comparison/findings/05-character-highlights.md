# 05: Character highlights are scattered single characters instead of words

- **Severity:** P1 (readability)
- **Owner:** diff-worker (character diff), diff-view (rendering)

## VS Code

Character changes are extended to word boundaries, nearby fragments are merged, and lines that change completely get no character highlights.

## Lvce Editor

A plain character-level diff: common letters inside changed words stay unhighlighted, which breaks words into fragments.

| Line                           | VS Code                                                   | Lvce Editor                                                                  |
| ------------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `word-changes.ts` 1 (original) | `export const [createUser] = …`                           | `export const create[User] = …`                                              |
| `word-changes.ts` 2 (modified) | `const [account] = { …, createdAt: [performance].now() }` | `const [acco]u[nt] = { …, createdAt: [perform]a[nc]e.now() }`                |
| `util.cpp` 4 (modified)        | `[// Sum of all values; returns 0 for an empty vector.]`  | `[//] [S]um[ ]o[f all value]s[;] [r]et[urns 0 f]or[ a]n[ emp]t[y] ve[ctor.]` |
| `util.cpp` 5 (modified)        | `[long long] sum(const std::vector<int>& values) {`       | `[long] [long] [sum(co]n[s]t [s]t[d::vect]o[r<in]t[>& v]al[ues)] [{]`        |
| `split-join.ts` 2 (modified)   | `  verbose: true,` (no highlight: the whole line is new)  | `[  v]er[b]os[e: ]t[rue,]`                                                   |

Across all fixtures, highlights on lines both editors mark as changed are identical for only some lines (column "Lvce char highlights identical" in [`../data/results/compare.md`](../data/results/compare.md): 3/12 for `word-changes.ts`, 0/9 for `util.cpp`, 0/5 for `inventory.py`).

![word changes](../screenshots/matrix/edge__edge__word-changes.ts--side.png)

## Recommendation

Port VS Code's refinement (`DefaultLinesDiffComputer.refineDiff`: word extension, `removeShortMatches`, `removeVeryShortMatchingTextBetweenLongDiffs`, and no inner changes for lines that differ too much) into diff-worker's character diff (diff-worker#45 computes character changes per hunk; refine those). `scripts/reference-diff.js` produces VS Code's exact ranges for every fixture and can serve as test data.
