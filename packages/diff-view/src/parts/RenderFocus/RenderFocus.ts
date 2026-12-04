import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'

export const renderFocus = (oldState: DiffViewState, newState: DiffViewState): RenderCommand | readonly [] => {
  if (newState.focus !== DiffEditorWhenExpression.FocusDiffEditorText) {
    return []
  }
  return [ViewletCommand.FocusSelector, newState.id, '.DiffEditorInput']
}
