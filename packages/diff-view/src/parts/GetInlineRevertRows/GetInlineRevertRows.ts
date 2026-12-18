import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import type { Hunk } from '../Hunk/Hunk.ts'

// Maps each inline-mode row to the hunk it belongs to (undefined for unchanged rows). Inserted rows are
// matched by their right line number and deleted rows by their left line number, so a pure deletion
// still has a row to hang its action on.
export const getInlineRevertRows = (rows: readonly InlineDiffRow[], hunks: readonly Hunk[]): readonly (number | undefined)[] => {
  return rows.map((row) => {
    const hunkIndex = hunks.findIndex((hunk) => {
      if (row.lineNumberRight !== null) {
        return row.lineNumberLeft === null && row.lineNumberRight - 1 >= hunk.rightStart && row.lineNumberRight - 1 < hunk.rightEnd
      }
      return row.lineNumberLeft !== null && row.lineNumberLeft - 1 >= hunk.leftStart && row.lineNumberLeft - 1 < hunk.leftEnd
    })
    return hunkIndex === -1 ? undefined : hunkIndex
  })
}
