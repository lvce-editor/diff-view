import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { isInlineDiffRendered } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { setDeltaX } from '../SetDeltaX/SetDeltaX.ts'

// Side-by-side panes scroll horizontally together, like VS Code's diff editor, whatever scrolled them.
// The scrolled pane keeps its clamped offset, and the other pane takes that same offset, clamped to its own range.
// Inline mode has a single pane, so it is only scrolled.
export const setSyncedDeltaX = (state: DiffViewState, pane: HorizontalScrollPane, deltaX: number): DiffViewState => {
  const scrolledState = setDeltaX(state, pane, deltaX)
  if (isInlineDiffRendered(state)) {
    return scrolledState
  }
  const appliedDeltaX = pane === 'left' ? scrolledState.deltaXLeft : scrolledState.deltaXRight
  const otherPane: HorizontalScrollPane = pane === 'left' ? 'right' : 'left'
  return setDeltaX(scrolledState, otherPane, appliedDeltaX)
}
