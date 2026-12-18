// Matches VS Code's diffEditor.hideUnchangedRegions defaults.
const contextLineCount = 3
const minimumLineCount = 3

// Replaces long runs of unchanged rows with a single placeholder row. Each change keeps
// contextLineCount unchanged rows above and below it; a run is only collapsed when at
// least minimumLineCount rows would be hidden. A file without changes collapses entirely.
export const collapseUnchangedRows = <T>(
  rows: readonly T[],
  isUnchanged: (row: T) => boolean,
  createHiddenRow: (hiddenLineCount: number) => T,
): readonly T[] => {
  const result: T[] = []
  const pushRange = (start: number, end: number): void => {
    for (let index = start; index < end; index++) {
      result.push(rows[index])
    }
  }
  let index = 0
  while (index < rows.length) {
    if (!isUnchanged(rows[index])) {
      result.push(rows[index])
      index++
      continue
    }
    const start = index
    while (index < rows.length && isUnchanged(rows[index])) {
      index++
    }
    const end = index
    const keepBefore = start === 0 ? 0 : contextLineCount
    const keepAfter = end === rows.length ? 0 : contextLineCount
    const hiddenLineCount = end - start - keepBefore - keepAfter
    if (hiddenLineCount < minimumLineCount) {
      pushRange(start, end)
      continue
    }
    pushRange(start, start + keepBefore)
    result.push(createHiddenRow(hiddenLineCount))
    pushRange(end - keepAfter, end)
  }
  return result
}
