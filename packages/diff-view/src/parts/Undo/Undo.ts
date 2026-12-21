import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as EditType from '../EditType/EditType.ts'
import { applyContentRight } from '../SetContentRight/SetContentRight.ts'
import { applyChanges, revertChanges } from '../UndoHistory/UndoHistory.ts'

const canEdit = (state: DiffViewState): boolean => {
  const { contentRight, errorRightMessage, renderModeRight, undoHistory } = state
  // A history recorded for different content (for example after a reload) must not be applied.
  return renderModeRight === 'text' && !errorRightMessage && undoHistory.content === contentRight
}

export const undo = (state: DiffViewState): DiffViewState => {
  const { contentRight, undoHistory } = state
  const group = undoHistory.undoStack.at(-1)
  if (!group || !canEdit(state)) {
    return state
  }
  const content = revertChanges(contentRight, group.changes)
  return {
    ...applyContentRight(state, content, '', group.cursorBefore),
    undoHistory: {
      content,
      lastEditType: EditType.None,
      redoStack: [...undoHistory.redoStack, group],
      undoStack: undoHistory.undoStack.slice(0, -1),
    },
  }
}

export const redo = (state: DiffViewState): DiffViewState => {
  const { contentRight, undoHistory } = state
  const group = undoHistory.redoStack.at(-1)
  if (!group || !canEdit(state)) {
    return state
  }
  const content = applyChanges(contentRight, group.changes)
  return {
    ...applyContentRight(state, content, '', group.cursorAfter),
    undoHistory: {
      content,
      lastEditType: EditType.None,
      redoStack: undoHistory.redoStack.slice(0, -1),
      undoStack: [...undoHistory.undoStack, group],
    },
  }
}
