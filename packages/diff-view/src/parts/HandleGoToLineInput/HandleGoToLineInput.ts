import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as InputSource from '../InputSource/InputSource.ts'

export const setGoToLineValue = (state: DiffViewState, value: string): DiffViewState => {
  return {
    ...state,
    goToLineInputSource: InputSource.Script,
    goToLineValue: value,
  }
}

// The value comes from the go to line input element, so rendering must not set it again; see renderIncremental.
export const handleGoToLineInput = (state: DiffViewState, value: string): DiffViewState => {
  return {
    ...state,
    goToLineInputSource: InputSource.User,
    goToLineValue: value,
  }
}
