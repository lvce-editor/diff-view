import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'

// Go to line moves the cursor of the modified side, so it needs that side to be text.
const canGoToLine = (state: DiffViewState): boolean => {
  const { diffNotice, errorRightMessage, renderModeRight } = state
  return !diffNotice && !errorRightMessage && renderModeRight === 'text'
}

export const showGoToLine = (state: DiffViewState): DiffViewState => {
  if (!canGoToLine(state)) {
    return state
  }
  const { focusVersion } = state
  return {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffGoToLineInput,
    focusVersion: focusVersion + 1,
    goToLineValue: '',
    goToLineVisible: true,
  }
}
