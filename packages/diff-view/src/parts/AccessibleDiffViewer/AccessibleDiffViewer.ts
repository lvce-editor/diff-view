import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { ChangeDirection } from '../JumpToChange/JumpToChange.ts'
import { clamp } from '../Clamp/Clamp.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getAccessibleDiffViewerRowCount } from '../GetAccessibleDiffViewerContent/GetAccessibleDiffViewerContent.ts'
import { getHunks } from '../GetHunks/GetHunks.ts'
import { getChangeHunkIndex, revealHunk } from '../JumpToChange/JumpToChange.ts'

// The viewer lists text lines, so it needs both sides to be text and a computed diff.
const canShow = (state: DiffViewState): boolean => {
  const { diffNotice, errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight } = state
  return !diffNotice && !errorLeftMessage && !errorRightMessage && renderModeLeft === 'text' && renderModeRight === 'text'
}

const isFocused = (state: DiffViewState): boolean => {
  const { accessibleDiffViewerVisible, focus } = state
  return accessibleDiffViewerVisible && focus === DiffEditorWhenExpression.FocusDiffAccessibleViewer
}

// From the viewer, F7 moves to the following hunk. From the editor, it opens the change after the
// cursor, like Alt+F5 does. Both wrap at the ends.
const getTargetHunkIndex = (state: DiffViewState, direction: ChangeDirection, hunkCount: number): number => {
  const { accessibleDiffViewerHunkIndex } = state
  const step = direction === 'next' ? 1 : -1
  if (isFocused(state)) {
    const current = clamp(accessibleDiffViewerHunkIndex, 0, hunkCount - 1)
    return (current + step + hunkCount) % hunkCount
  }
  const hunkIndex = getChangeHunkIndex(state, direction)
  if (hunkIndex !== -1) {
    return hunkIndex
  }
  return direction === 'next' ? 0 : hunkCount - 1
}

// Shows the hunk in the viewer, focuses its header row and moves the diff cursor to it, so the diff
// above the viewer shows the same change.
const showHunk = (state: DiffViewState, direction: ChangeDirection): DiffViewState => {
  const { inlineChanges } = state
  if (!canShow(state)) {
    return state
  }
  const hunkCount = getHunks(inlineChanges).length
  if (hunkCount === 0) {
    return state
  }
  const hunkIndex = getTargetHunkIndex(state, direction, hunkCount)
  const revealed = revealHunk(state, hunkIndex)
  return {
    ...revealed,
    accessibleDiffViewerHunkIndex: hunkIndex,
    accessibleDiffViewerRowIndex: 0,
    accessibleDiffViewerVisible: true,
    focus: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    focusVersion: revealed.focusVersion + 1,
  }
}

export const accessibleDiffViewerNext = (state: DiffViewState): DiffViewState => {
  return showHunk(state, 'next')
}

export const accessibleDiffViewerPrevious = (state: DiffViewState): DiffViewState => {
  return showHunk(state, 'previous')
}

const focusRow = (state: DiffViewState, delta: number): DiffViewState => {
  const { accessibleDiffViewerRowIndex, accessibleDiffViewerVisible, focusVersion } = state
  if (!accessibleDiffViewerVisible) {
    return state
  }
  const rowCount = getAccessibleDiffViewerRowCount(state)
  const current = clamp(accessibleDiffViewerRowIndex, 0, rowCount - 1)
  const rowIndex = clamp(current + delta, 0, rowCount - 1)
  if (rowIndex === accessibleDiffViewerRowIndex) {
    return state
  }
  // A new focus version moves DOM focus to the newly focused row.
  return { ...state, accessibleDiffViewerRowIndex: rowIndex, focusVersion: focusVersion + 1 }
}

export const accessibleDiffViewerFocusNextRow = (state: DiffViewState): DiffViewState => {
  return focusRow(state, 1)
}

export const accessibleDiffViewerFocusPreviousRow = (state: DiffViewState): DiffViewState => {
  return focusRow(state, -1)
}

export const closeAccessibleDiffViewer = (state: DiffViewState): DiffViewState => {
  const { accessibleDiffViewerVisible, focusVersion } = state
  if (!accessibleDiffViewerVisible) {
    return state
  }
  return {
    ...state,
    accessibleDiffViewerRowIndex: 0,
    accessibleDiffViewerVisible: false,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: focusVersion + 1,
  }
}
