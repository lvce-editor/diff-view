import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'

// Typing, pasting, cutting and deleting are edits; native undo and redo are not, like in VS Code.
const isEditInputType = (inputType: unknown): boolean => {
  return typeof inputType === 'string' && (inputType.startsWith('insert') || inputType.startsWith('delete'))
}

const canShowReadOnlyMessage = (state: DiffViewState): boolean => {
  const { diffMode, errorLeftMessage, focus, renderModeLeft } = state
  return diffMode !== 'inline' && renderModeLeft === 'text' && !errorLeftMessage && focus === DiffEditorWhenExpression.FocusDiffEditorOriginal
}

/**
The original side is read-only. An edit there changes nothing and, like VS Code, shows
"Cannot edit in read-only editor" at the cursor of the original side.
*/
const showReadOnlyMessage = (state: DiffViewState, inputType: unknown): DiffViewState => {
  if (!isEditInputType(inputType) || !canShowReadOnlyMessage(state)) {
    return state
  }
  const { leftEditor } = state
  return {
    ...state,
    readOnlyMessage: {
      cursorColumnIndex: leftEditor.cursorColumnIndex,
      cursorRowIndex: leftEditor.cursorRowIndex,
    },
  }
}

// Edits typed into the original side's hidden text area are prevented before they change it.
export const handleOriginalBeforeInput = (state: DiffViewState, inputType: unknown): DiffViewState => {
  return showReadOnlyMessage(state, inputType)
}

// Input that cannot be prevented, such as composition, reaches the hidden text area but still never edits the file.
export const handleOriginalInput = (state: DiffViewState, inputType: unknown): DiffViewState => {
  return showReadOnlyMessage(state, inputType)
}

const hideReadOnlyMessage = (state: DiffViewState): DiffViewState => {
  const { readOnlyMessage } = state
  if (!readOnlyMessage) {
    return state
  }
  return {
    ...state,
    readOnlyMessage: undefined,
  }
}

// Like VS Code, the message closes when the original side loses focus.
export const handleOriginalBlur = (state: DiffViewState): DiffViewState => {
  return hideReadOnlyMessage(state)
}
