import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getDeltaXFromThumbLeft } from '../HandleHorizontalScrollBarPointerMove/HandleHorizontalScrollBarPointerMove.ts'
import { setSyncedDeltaX } from '../SetSyncedDeltaX/SetSyncedDeltaX.ts'

export const handleHorizontalScrollBarPointerDown = (state: DiffViewState, pane: HorizontalScrollPane, clientX: number): DiffViewState => {
  const metrics = getHorizontalScrollMetrics(state, pane)
  if (metrics.maxDeltaX === 0) {
    return state
  }
  const relativeX = clientX - metrics.clientLeft
  const isThumbPointerDown = relativeX >= metrics.thumbLeft && relativeX <= metrics.thumbLeft + metrics.thumbWidth
  if (isThumbPointerDown) {
    return {
      ...state,
      horizontalScrollBarDragOffsetX: relativeX - metrics.thumbLeft,
      horizontalScrollBarDragPane: pane,
    }
  }
  // Clicking the track centers the thumb on the pointer, then dragging continues from there.
  const scrolledState = setSyncedDeltaX(state, pane, getDeltaXFromThumbLeft(metrics, relativeX - metrics.thumbWidth / 2))
  const nextMetrics = getHorizontalScrollMetrics(scrolledState, pane)
  return {
    ...scrolledState,
    horizontalScrollBarDragOffsetX: relativeX - nextMetrics.thumbLeft,
    horizontalScrollBarDragPane: pane,
  }
}
