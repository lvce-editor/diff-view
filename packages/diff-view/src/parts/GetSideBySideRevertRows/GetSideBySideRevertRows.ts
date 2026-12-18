import type { Hunk } from '../Hunk/Hunk.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

// Maps each side-by-side display row to the hunk it belongs to. Rows match getVisibleInlineDiffRows:
// a deletion directly followed by an insertion shares one display row.
export const getSideBySideRevertRows = (inlineChanges: readonly InlineDiffChange[], hunks: readonly Hunk[]): readonly (number | undefined)[] => {
  const displayRowOfChange: number[] = []
  let displayRow = 0
  for (let index = 0; index < inlineChanges.length; index++) {
    displayRowOfChange[index] = displayRow
    const current = inlineChanges[index]
    const next = inlineChanges.at(index + 1)
    if (current.type === InlineDiffChangeType.Deletion && next?.type === InlineDiffChangeType.Insertion) {
      displayRowOfChange[index + 1] = displayRow
      index++
    }
    displayRow++
  }
  const rows: (number | undefined)[] = []
  for (const [hunkIndex, hunk] of hunks.entries()) {
    for (let index = hunk.changeStart; index < hunk.changeEnd; index++) {
      rows[displayRowOfChange[index]] = hunkIndex
    }
  }
  return rows
}
