import type { EditedLineRange } from '../GetEditedLineRange/GetEditedLineRange.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

/**
Moves the rows of the previous diff to the lines of the modified side after an edit, until the
debounced re-diff replaces them. Lines after the edit move by the number of added or removed
lines, added lines become insertions and removed lines leave only their original side.
*/
export const shiftInlineChanges = (inlineChanges: readonly InlineDiffChange[], range: EditedLineRange): readonly InlineDiffChange[] => {
  const { newCount, oldCount, start } = range
  if (oldCount === newCount || inlineChanges.length === 0) {
    return inlineChanges
  }
  const oldEnd = start + oldCount
  const delta = newCount - oldCount
  const shifted: InlineDiffChange[] = []
  let addedLinesInserted = delta < 0
  const insertAddedLines = (): void => {
    if (addedLinesInserted) {
      return
    }
    addedLinesInserted = true
    for (let rightIndex = oldEnd; rightIndex < start + newCount; rightIndex++) {
      shifted.push({ leftIndex: -1, rightIndex, type: InlineDiffChangeType.Insertion })
    }
  }
  for (const change of inlineChanges) {
    const { rightIndex } = change
    if (rightIndex < start) {
      shifted.push(change)
      continue
    }
    if (rightIndex >= oldEnd) {
      insertAddedLines()
      shifted.push({ ...change, rightIndex: rightIndex + delta })
      continue
    }
    if (rightIndex - start < newCount) {
      shifted.push(change)
      continue
    }
    // The line was removed from the modified side.
    if (change.type === InlineDiffChangeType.Insertion) {
      continue
    }
    shifted.push({ leftIndex: change.leftIndex, rightIndex: -1, type: InlineDiffChangeType.Deletion })
  }
  insertAddedLines()
  return shifted
}
