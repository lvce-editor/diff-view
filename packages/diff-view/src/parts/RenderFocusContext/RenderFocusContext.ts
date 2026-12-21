import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export const renderFocusContext = (oldState: DiffViewState, newState: DiffViewState): RenderCommand => {
  const { focus, id } = newState
  return [ViewletCommand.SetFocusContext, id, focus]
}
