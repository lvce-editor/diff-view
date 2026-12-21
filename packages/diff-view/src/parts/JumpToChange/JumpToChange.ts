import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { Hunk } from '../Hunk/Hunk.ts'
import { clamp } from '../Clamp/Clamp.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { revealRowWithContext } from '../RevealRowWithContext/RevealRowWithContext.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'

export type ChangeDirection = 'next' | 'previous'

interface ChangeTarget {
  // Display row of the hunk's first changed row in the current diff mode.
  readonly displayRow: number
  readonly hunk: Hunk
  // Index of the hunk in getHunks.
  readonly hunkIndex: number
  // Right document line where the hunk starts. The right cursor is compared against this line.
  readonly rightStart: number
}

interface ChangeTargets {
  readonly hunkCount: number
  readonly targets: readonly ChangeTarget[]
}

// Returns the first changed display row of a hunk, or undefined when neither side of the hunk has a row.
const getChangeTarget = (hunk: Hunk, hunkIndex: number, rowMap: ReturnType<typeof getDiffRowMap>): ChangeTarget | undefined => {
  const leftRow: number | undefined = hunk.leftEnd > hunk.leftStart ? rowMap.left.documentToDisplay[hunk.leftStart] : undefined
  const rightRow: number | undefined = hunk.rightEnd > hunk.rightStart ? rowMap.right.documentToDisplay[hunk.rightStart] : undefined
  const rows = [leftRow, rightRow].filter((row): row is number => row !== undefined)
  if (rows.length === 0) {
    return undefined
  }
  return { displayRow: Math.min(...rows), hunk, hunkIndex, rightStart: hunk.rightStart }
}

const getChangeTargets = (state: DiffViewState): ChangeTargets => {
  const { inlineChanges } = state
  const hunks = getHunks(inlineChanges)
  if (hunks.length === 0) {
    return { hunkCount: 0, targets: [] }
  }
  const rowMap = getDiffRowMap(state)
  const targets = hunks.flatMap((hunk, hunkIndex) => {
    const target = getChangeTarget(hunk, hunkIndex, rowMap)
    return target ? [target] : []
  })
  return { hunkCount: hunks.length, targets }
}

// Next is the first change starting after the cursor line, previous is the last change starting before it. Both wrap at the ends.
const pickTarget = (targets: readonly ChangeTarget[], direction: ChangeDirection, cursorRow: number): ChangeTarget | undefined => {
  if (direction === 'next') {
    return targets.find((target) => target.rightStart > cursorRow) ?? targets.at(0)
  }
  return targets.findLast((target) => target.rightStart < cursorRow) ?? targets.at(-1)
}

// Describes the change for screen readers, like VS Code's accessible diff viewer.
const getChangeAnnouncement = (hunk: Hunk, index: number, total: number): string => {
  const { leftEnd, leftStart, rightEnd, rightStart } = hunk
  return DiffStrings.changeAnnouncement(index + 1, total, leftStart + 1, leftEnd - leftStart, rightStart + 1, rightEnd - rightStart)
}

const moveToTarget = (state: DiffViewState, target: ChangeTarget): DiffViewState => {
  const { totalLineCountRight } = state
  const lastRightLine = Math.max(totalLineCountRight - 1, 0)
  const cursorLine = clamp(target.rightStart, 0, lastRightLine)
  const revealed = revealRowWithContext(state, target.displayRow)
  return setCursorPosition(revealed, 0, cursorLine)
}

// Index of the hunk that change navigation in the given direction moves to, or -1 when there is none.
export const getChangeHunkIndex = (state: DiffViewState, direction: ChangeDirection): number => {
  const { rightEditor } = state
  const { targets } = getChangeTargets(state)
  const target = pickTarget(targets, direction, rightEditor.cursorRowIndex)
  return target ? target.hunkIndex : -1
}

// Moves the right cursor to the start of the hunk and reveals it with some context.
// Returns the same state when the hunk has no row to reveal.
export const revealHunk = (state: DiffViewState, hunkIndex: number): DiffViewState => {
  const { targets } = getChangeTargets(state)
  const target = targets.find((item) => item.hunkIndex === hunkIndex)
  if (!target) {
    return state
  }
  return moveToTarget(state, target)
}

// Moves the right cursor to the next or previous change and reveals it with some context.
// Identical files, or diffs without any row to reveal, return the same state.
export const jumpToChange = (state: DiffViewState, direction: ChangeDirection): DiffViewState => {
  const { rightEditor } = state
  const { hunkCount, targets } = getChangeTargets(state)
  const target = pickTarget(targets, direction, rightEditor.cursorRowIndex)
  if (!target) {
    return state
  }
  return {
    ...moveToTarget(state, target),
    ariaAnnouncement: getChangeAnnouncement(target.hunk, target.hunkIndex, hunkCount),
  }
}
