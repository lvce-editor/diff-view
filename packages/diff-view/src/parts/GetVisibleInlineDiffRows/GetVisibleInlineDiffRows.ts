import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { collapseUnchangedRows } from '../CollapseUnchangedRows/CollapseUnchangedRows.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

export interface VisibleInlineDiffRow {
  // Set on "N hidden lines" placeholder rows, which have no change on either side.
  readonly hiddenLineCount?: number
  readonly leftChange?: InlineDiffChange
  readonly rightChange?: InlineDiffChange
}

const isUnchangedRow = (row: VisibleInlineDiffRow): boolean => {
  return row.leftChange !== undefined && row.leftChange === row.rightChange && row.leftChange.type === InlineDiffChangeType.None
}

const createHiddenRow = (hiddenLineCount: number): VisibleInlineDiffRow => {
  return { hiddenLineCount }
}

const getAllVisibleInlineDiffRows = (inlineChanges: readonly InlineDiffChange[]): readonly VisibleInlineDiffRow[] => {
  const visibleRows: VisibleInlineDiffRow[] = []

  for (let index = 0; index < inlineChanges.length; index++) {
    const inlineChange = inlineChanges[index]
    const nextInlineChange = inlineChanges.at(index + 1)

    if (inlineChange.type === InlineDiffChangeType.Deletion && nextInlineChange?.type === InlineDiffChangeType.Insertion) {
      visibleRows.push({
        leftChange: inlineChange,
        rightChange: nextInlineChange,
      })
      index++
      continue
    }

    if (inlineChange.type === InlineDiffChangeType.Deletion) {
      visibleRows.push({
        leftChange: inlineChange,
      })
      continue
    }

    if (inlineChange.type === InlineDiffChangeType.Insertion) {
      visibleRows.push({
        rightChange: inlineChange,
      })
      continue
    }

    visibleRows.push({
      leftChange: inlineChange,
      rightChange: inlineChange,
    })
  }

  return visibleRows
}

export const getVisibleInlineDiffRows = (
  inlineChanges: readonly InlineDiffChange[],
  hideUnchangedRegions = false,
): readonly VisibleInlineDiffRow[] => {
  const rows = getAllVisibleInlineDiffRows(inlineChanges)
  if (!hideUnchangedRegions) {
    return rows
  }
  return collapseUnchangedRows(rows, isUnchangedRow, createHiddenRow)
}
