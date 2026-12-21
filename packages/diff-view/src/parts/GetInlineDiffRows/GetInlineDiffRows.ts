import type { InlineDiffRow } from '../InlineDiffRow/InlineDiffRow.ts'
import { collapseUnchangedRows } from '../CollapseUnchangedRows/CollapseUnchangedRows.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getContextRow } from '../GetContextRow/GetContextRow.ts'
import { getDeletionRow } from '../GetDeletionRow/GetDeletionRow.ts'
import { getDeletionRows } from '../GetDeletionRows/GetDeletionRows.ts'
import { getInsertionRow } from '../GetInsertionRow/GetInsertionRow.ts'
import { getInsertionRows } from '../GetInsertionRows/GetInsertionRows.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getLookAheadRows } from '../GetLookAheadRows/GetLookAheadRows.ts'
import { InlineDiffRowType as InlineDiffRowTypeValue } from '../InlineDiffRowType/InlineDiffRowType.ts'
import { isEmptySideDiff } from '../IsEmptySideDiff/IsEmptySideDiff.ts'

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

interface Position {
  readonly leftIndex: number
  readonly leftLineNumber: number
  readonly rightIndex: number
  readonly rightLineNumber: number
}

interface ChangedRun {
  readonly position: Position
  readonly rows: readonly InlineDiffRow[]
}

const startPosition: Position = { leftIndex: 0, leftLineNumber: 1, rightIndex: 0, rightLineNumber: 1 }

const advancePosition = (position: Position, leftCount: number, rightCount: number): Position => {
  return {
    leftIndex: position.leftIndex + leftCount,
    leftLineNumber: position.leftLineNumber + leftCount,
    rightIndex: position.rightIndex + rightCount,
    rightLineNumber: position.rightLineNumber + rightCount,
  }
}

const hasRemainingLines = (leftLines: readonly string[], rightLines: readonly string[], position: Position): boolean => {
  return position.leftIndex < leftLines.length || position.rightIndex < rightLines.length
}

const isUnchangedAt = (leftLines: readonly string[], rightLines: readonly string[], position: Position): boolean => {
  return (
    position.leftIndex < leftLines.length &&
    position.rightIndex < rightLines.length &&
    leftLines[position.leftIndex] === rightLines[position.rightIndex]
  )
}

// Consumes one changed run (the rows up to the next unchanged row or the end of the content). Within a run, all
// deleted rows are returned before all inserted rows, so each replaced block reads as its deletions then its insertions.
const getChangedRun = (leftLines: readonly string[], rightLines: readonly string[], start: Position): ChangedRun => {
  const deletionRows: InlineDiffRow[] = []
  const insertionRows: InlineDiffRow[] = []
  let position = start

  while (hasRemainingLines(leftLines, rightLines, position) && !isUnchangedAt(leftLines, rightLines, position)) {
    const lookAheadRows =
      position.leftIndex < leftLines.length && position.rightIndex < rightLines.length
        ? getLookAheadRows(leftLines, rightLines, position.leftIndex, position.rightIndex, position.leftLineNumber, position.rightLineNumber)
        : undefined

    if (lookAheadRows) {
      const targetRows = lookAheadRows.leftCount > 0 ? deletionRows : insertionRows
      targetRows.push(...lookAheadRows.rows)
      position = advancePosition(position, lookAheadRows.leftCount, lookAheadRows.rightCount)
      continue
    }

    let leftCount = 0
    let rightCount = 0
    if (position.leftIndex < leftLines.length) {
      deletionRows.push(getDeletionRow(position.leftLineNumber, leftLines[position.leftIndex]))
      leftCount = 1
    }
    if (position.rightIndex < rightLines.length) {
      insertionRows.push(getInsertionRow(position.rightLineNumber, rightLines[position.rightIndex]))
      rightCount = 1
    }
    position = advancePosition(position, leftCount, rightCount)
  }

  return { position, rows: [...deletionRows, ...insertionRows] }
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

const getMatchedRows = (leftLines: readonly string[], rightLines: readonly string[]): readonly InlineDiffRow[] => {
  const rows: InlineDiffRow[] = []
  let position = startPosition

  while (hasRemainingLines(leftLines, rightLines, position)) {
    if (isUnchangedAt(leftLines, rightLines, position)) {
      rows.push(getContextRow(position.leftLineNumber, position.rightLineNumber, leftLines[position.leftIndex]))
      position = advancePosition(position, 1, 1)
      continue
    }

    const { position: nextPosition, rows: changedRows } = getChangedRun(leftLines, rightLines, position)
    for (const row of changedRows) {
      rows.push(row)
    }
    position = nextPosition
  }

  return rows
}

// An empty side is not matched with the other side (see isEmptySideDiff): all of its lines are deleted and all lines
// of the other side are inserted.
const getRows = (leftLines: readonly string[], rightLines: readonly string[]): readonly InlineDiffRow[] => {
  if (isEmptySideDiff(leftLines, rightLines)) {
    return [...getDeletionRows(leftLines, 0, leftLines.length, 1), ...getInsertionRows(rightLines, 0, rightLines.length, 1)]
  }
  return getMatchedRows(leftLines, rightLines)
}

const computeInlineDiffRows = (contentLeft: string, contentRight: string, hideUnchangedRegions: boolean): readonly InlineDiffRow[] => {
  const rows = getRows(getLines(contentLeft), getLines(contentRight))
  const decoratedRows = addConflictDecoratorRows(rows)
  if (!hideUnchangedRegions) {
    return decoratedRows
  }
  return collapseUnchangedRows(decoratedRows, isUnchangedRow, getHiddenRow)
}

interface InlineDiffRowsCache {
  readonly contentLeft: string
  readonly contentRight: string
  readonly hideUnchangedRegions: boolean
  readonly rows: readonly InlineDiffRow[]
}

// An edit and the render that follows need the rows several times (line count, rows, row map), so the last result is kept.
const inlineDiffRowsCache: { last?: InlineDiffRowsCache } = {}

export const getInlineDiffRows = (contentLeft: string, contentRight: string, hideUnchangedRegions = false): readonly InlineDiffRow[] => {
  const { last } = inlineDiffRowsCache
  if (last && last.contentLeft === contentLeft && last.contentRight === contentRight && last.hideUnchangedRegions === hideUnchangedRegions) {
    return last.rows
  }
  const rows = computeInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions)
  inlineDiffRowsCache.last = { contentLeft, contentRight, hideUnchangedRegions, rows }
  return rows
}
