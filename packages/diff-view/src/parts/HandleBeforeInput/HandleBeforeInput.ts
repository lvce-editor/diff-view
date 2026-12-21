import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { setGoToLineValue } from '../HandleGoToLineInput/HandleGoToLineInput.ts'
import { setSearchQuery } from '../HandleSearchInput/HandleSearchInput.ts'
import { redo, undo } from '../Undo/Undo.ts'

const handleSearchBeforeInput = (state: DiffViewState, inputType: string, data: string | null): DiffViewState => {
  // Typed through the command rather than the search input element, so rendering updates the element's value.
  switch (inputType) {
    case 'deleteContentBackward':
      return setSearchQuery(state, state.searchQuery.slice(0, -1))
    case 'insertText':
      return setSearchQuery(state, `${state.searchQuery}${data ?? ''}`)
    default:
      return state
  }
}

const handleGoToLineBeforeInput = (state: DiffViewState, inputType: string, data: string | null): DiffViewState => {
  // Like the search input, the go to line input never edits the modified side.
  switch (inputType) {
    case 'deleteContentBackward':
      return setGoToLineValue(state, state.goToLineValue.slice(0, -1))
    case 'insertText':
      return setGoToLineValue(state, `${state.goToLineValue}${data ?? ''}`)
    default:
      return state
  }
}

export const handleBeforeInput = (state: DiffViewState, inputType: string, data: string | null = ''): DiffViewState => {
  if (state.focus === DiffEditorWhenExpression.FocusDiffSearchInput) {
    return handleSearchBeforeInput(state, inputType, data)
  }
  if (state.focus === DiffEditorWhenExpression.FocusDiffGoToLineInput) {
    return handleGoToLineBeforeInput(state, inputType, data)
  }
  switch (inputType) {
    // Native undo (for example the Edit menu) must use the diff view's history, not the hidden input's.
    case 'historyRedo':
      return redo(state)
    case 'historyUndo':
      return undo(state)
    case 'insertText': {
      const newInputValue = `${state.inputValue}${data ?? ''}`
      return applyEditInput(state, newInputValue)
    }
    default:
      return state
  }
}
