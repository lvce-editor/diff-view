import { ViewletCommand } from '@lvce-editor/constants'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as InputName from '../InputName/InputName.ts'

export const renderValue = (oldState: DiffViewState, newState: DiffViewState): RenderCommand => {
  const { id, inputValue } = newState
  return [ViewletCommand.SetValueByName, id, InputName.DiffEditorInput, inputValue]
}
