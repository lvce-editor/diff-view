import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { getWheelDeltaY } from '../GetWheelDeltaY/GetWheelDeltaY.ts'
import { setSyncedDeltaX } from '../SetSyncedDeltaX/SetSyncedDeltaX.ts'

const getHorizontalDelta = (eventDeltaX: number, eventDeltaY: number, shiftKey: boolean): number => {
  if (eventDeltaX) {
    return eventDeltaX
  }
  // Shift + vertical wheel scrolls horizontally, like in VS Code.
  return shiftKey ? eventDeltaY : 0
}

// Scrolls the pane under the pointer and syncs the other pane. Vertical scrolling is handled by handleWheel on the editor root.
export const handleHorizontalWheel = (
  state: DiffViewState,
  pane: HorizontalScrollPane,
  deltaMode: number,
  eventDeltaX: number,
  eventDeltaY: number,
  shiftKey: boolean,
): DiffViewState => {
  const delta = getHorizontalDelta(eventDeltaX, eventDeltaY, shiftKey)
  if (!delta) {
    return state
  }
  const { deltaX, maxDeltaX, viewportWidth } = getHorizontalScrollMetrics(state, pane)
  if (maxDeltaX === 0) {
    return state
  }
  const { itemHeight } = state
  return setSyncedDeltaX(state, pane, deltaX + getWheelDeltaY(deltaMode, delta, itemHeight, viewportWidth))
}
