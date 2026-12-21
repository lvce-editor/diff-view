import type { InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { InlineDiffRowType } from '../GetInlineDiffRows/GetInlineDiffRows.ts'

export interface InlineDiffLineNumberText {
  readonly left: string
  readonly right: string
}

// Original and modified line numbers are rendered in separate columns, so each side is returned on its own.
export const getInlineDiffLineNumberText = (row: InlineDiffRow): InlineDiffLineNumberText => {
  if (row.type === InlineDiffRowType.GitButtons || row.type === InlineDiffRowType.IncomingChange || row.type === InlineDiffRowType.Hidden) {
    return { left: '', right: '' }
  }
  return {
    left: row.lineNumberLeft === null ? '' : String(row.lineNumberLeft),
    right: row.lineNumberRight === null ? '' : String(row.lineNumberRight),
  }
}
