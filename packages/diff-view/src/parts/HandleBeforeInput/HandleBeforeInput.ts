import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { setSearchQuery } from '../HandleSearchInput/HandleSearchInput.ts'

const handleSearchBeforeInput = (state: DiffViewState, inputType: string, data: string | null): DiffViewState => {
  // beforeinput is prevented for the search input, so the query is the only source of its value.
  switch (inputType) {
    case 'deleteContentBackward':
      return setSearchQuery(state, state.searchQuery.slice(0, -1))
    case 'insertText':
      return setSearchQuery(state, `${state.searchQuery}${data ?? ''}`)
    default:
      return state
  }
}

export const handleBeforeInput = async (state: DiffViewState, inputType: string, data: string | null = ''): Promise<DiffViewState> => {
  if (state.focus === DiffEditorWhenExpression.FocusDiffSearchInput) {
    return handleSearchBeforeInput(state, inputType, data)
  }
  switch (inputType) {
    case 'insertText': {
      const newInputValue = `${state.inputValue}${data ?? ''}`
      return applyEditInput(state, newInputValue)
    }
    default:
      return state
  }
}
