import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import * as InputSource from '../InputSource/InputSource.ts'

export const hideGoToLine = (state: DiffViewState): DiffViewState => {
  const { focusVersion } = state
  return {
    ...state,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: focusVersion + 1,
    goToLineInputSource: InputSource.Script,
    goToLineValue: '',
    goToLineVisible: false,
  }
}
