import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

export const handleGoToLineInput = (state: DiffViewState, value: string): DiffViewState => {
  return {
    ...state,
    goToLineValue: value,
  }
}
