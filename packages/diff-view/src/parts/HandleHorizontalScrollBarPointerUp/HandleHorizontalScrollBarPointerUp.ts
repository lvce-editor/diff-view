import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { handleHorizontalScrollBarPointerMove } from '../HandleHorizontalScrollBarPointerMove/HandleHorizontalScrollBarPointerMove.ts'

export const handleHorizontalScrollBarPointerUp = (state: DiffViewState, clientX: number): DiffViewState => {
  const { horizontalScrollBarDragPane } = state
  if (!horizontalScrollBarDragPane) {
    return state
  }
  const nextState = handleHorizontalScrollBarPointerMove(state, clientX)
  return {
    ...nextState,
    horizontalScrollBarDragOffsetX: 0,
    horizontalScrollBarDragPane: '',
  }
}
