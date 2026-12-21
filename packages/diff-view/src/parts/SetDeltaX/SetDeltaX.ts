import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'

export const setDeltaX = (state: DiffViewState, pane: HorizontalScrollPane, deltaX: number): DiffViewState => {
  const { deltaXLeft, deltaXRight } = state
  const { maxDeltaX } = getHorizontalScrollMetrics(state, pane)
  const nextDeltaX = Math.round(Math.min(Math.max(deltaX, 0), maxDeltaX))
  if (pane === 'left') {
    return deltaXLeft === nextDeltaX ? state : { ...state, deltaXLeft: nextDeltaX }
  }
  return deltaXRight === nextDeltaX ? state : { ...state, deltaXRight: nextDeltaX }
}
