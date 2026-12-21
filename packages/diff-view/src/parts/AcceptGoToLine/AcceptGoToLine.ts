import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { clamp } from '../Clamp/Clamp.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { hideGoToLine } from '../HideGoToLine/HideGoToLine.ts'
import { parseGoToLinePosition } from '../ParseGoToLinePosition/ParseGoToLinePosition.ts'
import { revealCursorHorizontally } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'
import { revealRowInCenter } from '../RevealRowInCenter/RevealRowInCenter.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'
import { setHideUnchangedRegions } from '../SetHideUnchangedRegions/SetHideUnchangedRegions.ts'

export interface GoToLineTarget {
  readonly columnIndex: number
  readonly rowIndex: number
}

// Like VS Code, a line or column past the end goes to the last line or the end of the line.
export const getGoToLineTarget = (contentRight: string, value: string): GoToLineTarget | undefined => {
  const position = parseGoToLinePosition(value)
  if (!position) {
    return undefined
  }
  const lines = getLines(contentRight)
  const rowIndex = clamp(position.rowIndex, 0, lines.length - 1)
  const columnIndex = clamp(position.columnIndex ?? 0, 0, lines[rowIndex].length)
  return { columnIndex, rowIndex }
}

const getDisplayRow = (state: DiffViewState, rowIndex: number): number | undefined => {
  return getDiffRowMap(state).right.documentToDisplay[rowIndex]
}

// A line inside a collapsed unchanged region has no display row, so the regions are shown first.
const ensureRowDisplayed = (state: DiffViewState, rowIndex: number): DiffViewState => {
  const { hideUnchangedRegions } = state
  if (!hideUnchangedRegions || getDisplayRow(state, rowIndex) !== undefined) {
    return state
  }
  return setHideUnchangedRegions(state, false)
}

// Moves the cursor of the modified side to the typed line (and column) and reveals it in the center.
// An invalid value keeps the widget open, like VS Code's Go to Line.
export const acceptGoToLine = (state: DiffViewState): DiffViewState => {
  const { contentRight, goToLineValue } = state
  const target = getGoToLineTarget(contentRight, goToLineValue)
  if (!target) {
    return state
  }
  const { columnIndex, rowIndex } = target
  const shown = ensureRowDisplayed(hideGoToLine(state), rowIndex)
  const displayRow = getDisplayRow(shown, rowIndex) ?? rowIndex
  const revealed = revealRowInCenter(shown, displayRow)
  // Typing replaces the text typed since the cursor was placed, so the new cursor position starts with an empty input, like a click.
  return revealCursorHorizontally({ ...setCursorPosition(revealed, columnIndex, rowIndex), inputValue: '' })
}
