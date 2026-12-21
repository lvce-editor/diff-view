import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'

export const handleInput = (state: DiffViewState, value: string): DiffViewState => {
  return applyEditInput(state, value)
}
