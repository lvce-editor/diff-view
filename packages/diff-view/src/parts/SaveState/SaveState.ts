import type { SavedState } from '../SavedState/SavedState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as DiffViewStates from '../DiffViewStates/DiffViewStates.ts'

export const saveState = (uid: number): SavedState => {
  Assert.number(uid)
  const { newState } = DiffViewStates.get(uid)
  const { deltaXLeft, deltaXRight, deltaY, inputValue, maxLineY, minLineY, root } = newState
  return {
    deltaXLeft,
    deltaXRight,
    deltaY,
    inputValue,
    maxLineY,
    minLineY,
    root,
  }
}
