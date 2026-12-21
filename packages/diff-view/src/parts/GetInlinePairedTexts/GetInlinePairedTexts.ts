import type { InlineDiffRow } from '../InlineDiffRow/InlineDiffRow.ts'
import { InlineDiffRowType } from '../InlineDiffRowType/InlineDiffRowType.ts'

const isDeletionRow = (row: InlineDiffRow): boolean => {
  return row.type === InlineDiffRowType.Deletion
}

const isInsertionRow = (row: InlineDiffRow): boolean => {
  return row.type === InlineDiffRowType.Insertion
}

const isChangeRow = (row: InlineDiffRow): boolean => {
  return isDeletionRow(row) || isInsertionRow(row)
}

const getBlockPairedTexts = (block: readonly InlineDiffRow[]): readonly (string | undefined)[] => {
  const deletions = block.filter(isDeletionRow)
  const insertions = block.filter(isInsertionRow)
  let deletionIndex = 0
  let insertionIndex = 0
  return block.map((row) => {
    if (isDeletionRow(row)) {
      return insertions[deletionIndex++]?.text
    }
    return deletions[insertionIndex++]?.text
  })
}

// For each inline row, returns the text of the row on the other side that it is compared with for
// character-level highlights, or undefined. Within a block of adjacent changed rows, the nth deleted
// row is paired with the nth inserted row, whether the rows are interleaved or grouped.
export const getInlinePairedTexts = (rows: readonly InlineDiffRow[]): readonly (string | undefined)[] => {
  const pairedTexts: (string | undefined)[] = []
  let index = 0
  while (index < rows.length) {
    if (!isChangeRow(rows[index])) {
      pairedTexts.push(undefined)
      index++
      continue
    }
    const start = index
    while (index < rows.length && isChangeRow(rows[index])) {
      index++
    }
    pairedTexts.push(...getBlockPairedTexts(rows.slice(start, index)))
  }
  return pairedTexts
}
