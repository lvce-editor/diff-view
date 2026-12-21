import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { handleClickRightSide } from '../HandleClickRightSide/HandleClickRightSide.ts'
import { isRightSideAt } from '../IsRightSideAt/IsRightSideAt.ts'

export const handleClickAt = (state: DiffViewState, clientX: number, clientY: number, targetName: string): DiffViewState => {
  if (!isRightSideAt(state, clientX, clientY)) {
    return state
  }
  return handleClickRightSide(state, clientX, clientY)
}
