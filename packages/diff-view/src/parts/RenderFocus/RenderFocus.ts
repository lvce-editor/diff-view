import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as DiffEditorWhenExpression from '../DiffEditorWhenExpression/DiffEditorWhenExpression.ts'

export const renderFocus = (oldState: DiffViewState, newState: DiffViewState): RenderCommand | readonly [] => {
  switch (newState.focus) {
    case DiffEditorWhenExpression.FocusDiffAccessibleViewer:
      return [ViewletCommand.FocusSelector, newState.id, '.DiffAccessibleViewerRowFocused']
    case DiffEditorWhenExpression.FocusDiffEditorOriginal:
      return [ViewletCommand.FocusSelector, newState.id, '.DiffEditorOriginalInput']
    case DiffEditorWhenExpression.FocusDiffEditorText:
      return [ViewletCommand.FocusSelector, newState.id, '.DiffEditorInput']
    case DiffEditorWhenExpression.FocusDiffGoToLineInput:
      return [ViewletCommand.FocusSelector, newState.id, '.DiffGoToLineInput']
    case DiffEditorWhenExpression.FocusDiffSearchInput:
      return [ViewletCommand.FocusSelector, newState.id, '.DiffSearchInput']
    default:
      return []
  }
}
