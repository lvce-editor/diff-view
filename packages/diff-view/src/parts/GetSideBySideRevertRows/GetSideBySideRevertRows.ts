import type { Hunk } from '../Hunk/Hunk.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'

// Maps the side-by-side display row of each hunk's first change to the hunk, so each hunk has one
// Revert and one Stage button. Rows match getVisibleInlineDiffRows: a deletion directly followed by
// an insertion shares one display row, and collapsed unchanged regions occupy a single placeholder row.
const computeSideBySideRevertRows = (
  inlineChanges: readonly InlineDiffChange[],
  hunks: readonly Hunk[],
  hideUnchangedRegions: boolean,
): readonly (number | undefined)[] => {
  const displayRowOfChange = new Map<InlineDiffChange, number>()
  for (const [displayRow, row] of getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions).entries()) {
    if (row.leftChange) {
      displayRowOfChange.set(row.leftChange, displayRow)
    }
    if (row.rightChange) {
      displayRowOfChange.set(row.rightChange, displayRow)
    }
  }
  const rows: (number | undefined)[] = []
  for (const [hunkIndex, hunk] of hunks.entries()) {
    let firstDisplayRow: number | undefined
    for (let index = hunk.changeStart; index < hunk.changeEnd; index++) {
      const displayRow = displayRowOfChange.get(inlineChanges[index])
      if (displayRow !== undefined && (firstDisplayRow === undefined || displayRow < firstDisplayRow)) {
        firstDisplayRow = displayRow
      }
    }
    if (firstDisplayRow !== undefined) {
      rows[firstDisplayRow] = hunkIndex
    }
  }
  return rows
}

interface RevertRowsCache {
  readonly hideUnchangedRegions: boolean
  readonly hunks: readonly Hunk[]
  readonly inlineChanges: readonly InlineDiffChange[]
  readonly rows: readonly (number | undefined)[]
}

// Typing renders on every key, so the rows of the last diff are reused while the diff is unchanged.
const revertRowsCache: { last?: RevertRowsCache } = {}

export const getSideBySideRevertRows = (
  inlineChanges: readonly InlineDiffChange[],
  hunks: readonly Hunk[],
  hideUnchangedRegions = false,
): readonly (number | undefined)[] => {
  const { last } = revertRowsCache
  if (last && last.inlineChanges === inlineChanges && last.hunks === hunks && last.hideUnchangedRegions === hideUnchangedRegions) {
    return last.rows
  }
  const rows = computeSideBySideRevertRows(inlineChanges, hunks, hideUnchangedRegions)
  revertRowsCache.last = { hideUnchangedRegions, hunks, inlineChanges, rows }
  return rows
}
