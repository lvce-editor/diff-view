export interface EditedLineRange {
  // Number of changed lines after the edit.
  readonly newCount: number
  // Number of changed lines before the edit.
  readonly oldCount: number
  // Number of lines at the start that the edit did not change.
  readonly start: number
}

/**
Finds the lines that an edit changed by skipping the lines that are equal at the start and at the end.
*/
export const getEditedLineRange = (oldLines: readonly string[], newLines: readonly string[]): EditedLineRange => {
  const maxCommon = Math.min(oldLines.length, newLines.length)
  let start = 0
  while (start < maxCommon && oldLines[start] === newLines[start]) {
    start++
  }
  let end = 0
  while (end < maxCommon - start && oldLines[oldLines.length - 1 - end] === newLines[newLines.length - 1 - end]) {
    end++
  }
  return {
    newCount: newLines.length - start - end,
    oldCount: oldLines.length - start - end,
    start,
  }
}
