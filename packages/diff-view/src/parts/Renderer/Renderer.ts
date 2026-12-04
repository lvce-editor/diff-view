import type { DiffViewState } from '../DiffViewState/DiffViewState.js'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export interface Renderer {
  (oldState: DiffViewState, newState: DiffViewState): RenderCommand | readonly []
}
