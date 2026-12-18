import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'

export const showSearch = (state: DiffViewState): DiffViewState => {
  const { focusVersion } = state
  return {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffSearchInput,
    focusVersion: focusVersion + 1,
    searchVisible: true,
  }
}
