import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { isInlineDiffRendered } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { handleClickRightSide } from '../HandleClickRightSide/HandleClickRightSide.ts'
import { isRightSideAt } from '../IsRightSideAt/IsRightSideAt.ts'

// Inline mode has a single pane: its rows are edited as the modified side.
export const handleClickAt = (state: DiffViewState, clientX: number, clientY: number, targetName: string): DiffViewState => {
  if (!isInlineDiffRendered(state) && !isRightSideAt(state, clientX, clientY)) {
    return state
  }
  return handleClickRightSide(state, clientX, clientY)
}
