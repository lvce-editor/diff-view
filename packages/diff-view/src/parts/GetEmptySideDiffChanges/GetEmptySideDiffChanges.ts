import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

// Returns all lines of both sides as one changed block, in the same shape as the diff worker: paired
// deletions and insertions first, then the remaining lines of the longer side.
export const getEmptySideDiffChanges = (linesLeft: readonly string[], linesRight: readonly string[]): readonly InlineDiffChange[] => {
  const changes: InlineDiffChange[] = []
  const pairedCount = Math.min(linesLeft.length, linesRight.length)
  for (let index = 0; index < pairedCount; index++) {
    changes.push({ leftIndex: index, rightIndex: index, type: InlineDiffChangeType.Deletion })
    changes.push({ leftIndex: index, rightIndex: index, type: InlineDiffChangeType.Insertion })
  }
  for (let index = pairedCount; index < linesLeft.length; index++) {
    changes.push({ leftIndex: index, rightIndex: -1, type: InlineDiffChangeType.Deletion })
  }
  for (let index = pairedCount; index < linesRight.length; index++) {
    changes.push({ leftIndex: -1, rightIndex: index, type: InlineDiffChangeType.Insertion })
  }
  return changes
}
