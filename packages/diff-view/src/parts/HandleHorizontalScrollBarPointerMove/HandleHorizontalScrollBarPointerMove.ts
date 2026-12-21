import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { setSyncedDeltaX } from '../SetSyncedDeltaX/SetSyncedDeltaX.ts'

export const getDeltaXFromThumbLeft = (metrics: HorizontalScrollMetrics, thumbLeft: number): number => {
  const scrollRange = metrics.viewportWidth - metrics.thumbWidth
  if (scrollRange <= 0) {
    return 0
  }
  const clampedThumbLeft = Math.min(Math.max(thumbLeft, 0), scrollRange)
  return (clampedThumbLeft / scrollRange) * metrics.maxDeltaX
}

export const handleHorizontalScrollBarPointerMove = (state: DiffViewState, clientX: number): DiffViewState => {
  const { horizontalScrollBarDragOffsetX, horizontalScrollBarDragPane: pane } = state
  if (!pane) {
    return state
  }
  const metrics = getHorizontalScrollMetrics(state, pane)
  const thumbLeft = clientX - metrics.clientLeft - horizontalScrollBarDragOffsetX
  return setSyncedDeltaX(state, pane, getDeltaXFromThumbLeft(metrics, thumbLeft))
}
