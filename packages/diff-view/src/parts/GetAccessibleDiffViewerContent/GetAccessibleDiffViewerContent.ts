import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { Hunk } from '../Hunk/Hunk.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { clamp } from '../Clamp/Clamp.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getLines } from '../GetLines/GetLines.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

// Unchanged lines listed before and after the changed lines of a hunk, like VS Code and unified diffs.
const contextLineCount = 3

export interface AccessibleDiffViewerRow {
  readonly ariaLabel: string
  // 1-based line numbers; 0 when the row has no line on that side.
  readonly modifiedLine: number
  readonly originalLine: number
  readonly text: string
  // An InlineDiffChangeType.
  readonly type: number
}

export interface AccessibleDiffViewerContent {
  // Label of the header row, for example "Difference 1 of 3: original line 6, 10 lines changed, …".
  readonly ariaLabel: string
  // Text of the header row, for example "1/3: @@ -6,10 +6,12 @@".
  readonly header: string
  readonly rows: readonly AccessibleDiffViewerRow[]
}

const getContextBefore = (inlineChanges: readonly InlineDiffChange[], hunk: Hunk): readonly InlineDiffChange[] => {
  let start = hunk.changeStart
  while (start > 0 && hunk.changeStart - start < contextLineCount && inlineChanges[start - 1].type === InlineDiffChangeType.None) {
    start--
  }
  return inlineChanges.slice(start, hunk.changeStart)
}

const getContextAfter = (inlineChanges: readonly InlineDiffChange[], hunk: Hunk): readonly InlineDiffChange[] => {
  let end = hunk.changeEnd
  while (end < inlineChanges.length && end - hunk.changeEnd < contextLineCount && inlineChanges[end].type === InlineDiffChangeType.None) {
    end++
  }
  return inlineChanges.slice(hunk.changeEnd, end)
}

const getRow = (change: InlineDiffChange, linesLeft: readonly string[], linesRight: readonly string[]): AccessibleDiffViewerRow => {
  const { leftIndex, rightIndex, type } = change
  if (type === InlineDiffChangeType.Deletion) {
    const text = linesLeft[leftIndex] ?? ''
    return { ariaLabel: DiffStrings.accessibleDiffViewerDeletedLine(text, leftIndex + 1), modifiedLine: 0, originalLine: leftIndex + 1, text, type }
  }
  if (type === InlineDiffChangeType.Insertion) {
    const text = linesRight[rightIndex] ?? ''
    return {
      ariaLabel: DiffStrings.accessibleDiffViewerInsertedLine(text, rightIndex + 1),
      modifiedLine: rightIndex + 1,
      originalLine: 0,
      text,
      type,
    }
  }
  const text = linesRight[rightIndex] ?? ''
  return {
    ariaLabel: DiffStrings.accessibleDiffViewerUnchangedLine(text, leftIndex + 1, rightIndex + 1),
    modifiedLine: rightIndex + 1,
    originalLine: leftIndex + 1,
    text,
    type,
  }
}

// Unified diff range: the first line and the number of listed lines of one side. A side without listed
// lines starts at the line before the change, as in unified diffs.
const getRange = (lines: readonly number[], emptyStart: number): readonly [number, number] => {
  if (lines.length === 0) {
    return [emptyStart, 0]
  }
  return [lines[0], lines.length]
}

// Returns undefined when the diff has no changes. A stale hunk index (for example after an edit
// removed a change) is clamped to the last hunk.
export const getAccessibleDiffViewerContent = (state: DiffViewState): AccessibleDiffViewerContent | undefined => {
  const { accessibleDiffViewerHunkIndex, contentLeft, contentRight, inlineChanges } = state
  const hunks = getHunks(inlineChanges)
  if (hunks.length === 0) {
    return undefined
  }
  const hunkIndex = clamp(accessibleDiffViewerHunkIndex, 0, hunks.length - 1)
  const hunk = hunks[hunkIndex]
  const changes = [
    ...getContextBefore(inlineChanges, hunk),
    ...inlineChanges.slice(hunk.changeStart, hunk.changeEnd),
    ...getContextAfter(inlineChanges, hunk),
  ]
  const linesLeft = getLines(contentLeft)
  const linesRight = getLines(contentRight)
  const rows = changes.map((change) => getRow(change, linesLeft, linesRight))
  const originalLines = rows.filter((row) => row.originalLine > 0).map((row) => row.originalLine)
  const modifiedLines = rows.filter((row) => row.modifiedLine > 0).map((row) => row.modifiedLine)
  const [originalStart, originalCount] = getRange(originalLines, hunk.leftStart)
  const [modifiedStart, modifiedCount] = getRange(modifiedLines, hunk.rightStart)
  const current = hunkIndex + 1
  return {
    ariaLabel: DiffStrings.accessibleDiffViewerDifference(current, hunks.length, originalStart, originalCount, modifiedStart, modifiedCount),
    header: `${current}/${hunks.length}: @@ -${originalStart},${originalCount} +${modifiedStart},${modifiedCount} @@`,
    rows,
  }
}

// Number of focusable rows, including the header row.
export const getAccessibleDiffViewerRowCount = (state: DiffViewState): number => {
  const content = getAccessibleDiffViewerContent(state)
  return content ? content.rows.length + 1 : 1
}
