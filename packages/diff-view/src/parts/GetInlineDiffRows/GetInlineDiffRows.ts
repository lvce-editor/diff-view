import type { InlineDiffRow } from '../InlineDiffRow/InlineDiffRow.ts'
import { collapseUnchangedRows } from '../CollapseUnchangedRows/CollapseUnchangedRows.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getContextRow } from '../GetContextRow/GetContextRow.ts'
import { getDeletionRow } from '../GetDeletionRow/GetDeletionRow.ts'
import { getInsertionRow } from '../GetInsertionRow/GetInsertionRow.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getLookAheadRows } from '../GetLookAheadRows/GetLookAheadRows.ts'
import { InlineDiffRowType as InlineDiffRowTypeValue } from '../InlineDiffRowType/InlineDiffRowType.ts'

export { type InlineDiffRow } from '../InlineDiffRow/InlineDiffRow.ts'
export const InlineDiffRowType = InlineDiffRowTypeValue
export type InlineDiffRowType = (typeof InlineDiffRowType)[keyof typeof InlineDiffRowType]

const conflictStartMarker = '<<<<<<< '
const conflictDividerMarker = '======='
const conflictEndMarker = '>>>>>>>'

const getGitButtonsRow = (): InlineDiffRow => {
  return {
    lineNumberLeft: null,
    lineNumberRight: null,
    text: DiffStrings.acceptCurrentChangeAcceptIncomingChangeAcceptBoth(),
    type: InlineDiffRowTypeValue.GitButtons,
  }
}

const getIncomingChangeRow = (): InlineDiffRow => {
  return {
    lineNumberLeft: null,
    lineNumberRight: null,
    text: DiffStrings.incomingChange(),
    type: InlineDiffRowTypeValue.IncomingChange,
  }
}

const getHiddenRow = (hiddenLineCount: number): InlineDiffRow => {
  return {
    lineNumberLeft: null,
    lineNumberRight: null,
    text: DiffStrings.hiddenLines(hiddenLineCount),
    type: InlineDiffRowTypeValue.Hidden,
  }
}

const isUnchangedRow = (row: InlineDiffRow): boolean => {
  return row.type === InlineDiffRowTypeValue.Context
}

const isConflictStart = (text: string): boolean => {
  return text.startsWith(conflictStartMarker)
}

const isConflictDivider = (text: string): boolean => {
  return text === conflictDividerMarker
}

const isConflictEnd = (text: string): boolean => {
  return text.startsWith(conflictEndMarker)
}

const addConflictDecoratorRows = (rows: readonly InlineDiffRow[]): readonly InlineDiffRow[] => {
  const decoratedRows: InlineDiffRow[] = []
  let insideConflict = false

  for (const row of rows) {
    if (isConflictStart(row.text)) {
      decoratedRows.push(getGitButtonsRow())
      insideConflict = true
    }

    decoratedRows.push(row)

    if (insideConflict && isConflictDivider(row.text)) {
      decoratedRows.push(getIncomingChangeRow())
    }

    if (insideConflict && isConflictEnd(row.text)) {
      insideConflict = false
    }
  }

  return decoratedRows
}

export const getInlineDiffRows = (contentLeft: string, contentRight: string, hideUnchangedRegions = false): readonly InlineDiffRow[] => {
  const leftLines = getLines(contentLeft)
  const rightLines = getLines(contentRight)
  const rows: InlineDiffRow[] = []
  let leftIndex = 0
  let rightIndex = 0
  let leftLineNumber = 1
  let rightLineNumber = 1

  while (leftIndex < leftLines.length || rightIndex < rightLines.length) {
    const leftLine = leftLines[leftIndex]
    const rightLine = rightLines[rightIndex]

    if (leftLine === rightLine && leftIndex < leftLines.length && rightIndex < rightLines.length) {
      rows.push(getContextRow(leftLineNumber, rightLineNumber, leftLine))
      leftIndex++
      rightIndex++
      leftLineNumber++
      rightLineNumber++
      continue
    }

    if (leftIndex < leftLines.length && rightIndex < rightLines.length) {
      const lookAheadRows = getLookAheadRows(leftLines, rightLines, leftIndex, rightIndex, leftLineNumber, rightLineNumber)
      if (lookAheadRows) {
        rows.push(...lookAheadRows.rows)
        leftIndex += lookAheadRows.leftCount
        leftLineNumber += lookAheadRows.leftCount
        rightIndex += lookAheadRows.rightCount
        rightLineNumber += lookAheadRows.rightCount
        continue
      }
    }

    if (leftIndex < leftLines.length) {
      rows.push(getDeletionRow(leftLineNumber, leftLines[leftIndex]))
      leftIndex++
      leftLineNumber++
    }

    if (rightIndex >= rightLines.length) {
      continue
    }

    rows.push(getInsertionRow(rightLineNumber, rightLines[rightIndex]))
    rightIndex++
    rightLineNumber++
  }

  const decoratedRows = addConflictDecoratorRows(rows)
  if (!hideUnchangedRegions) {
    return decoratedRows
  }
  return collapseUnchangedRows(decoratedRows, isUnchangedRow, getHiddenRow)
}
