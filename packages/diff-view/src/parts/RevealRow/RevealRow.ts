import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getRowsHeight } from '../RevealRowInCenter/RevealRowInCenter.ts'
import { setDeltaY } from '../SetDeltaY/SetDeltaY.ts'

// Scrolls as little as possible so that the display row is completely visible, like VS Code when the cursor moves.
export const revealRow = (state: DiffViewState, row: number): DiffViewState => {
  const { scrollBarActive } = state
  if (!scrollBarActive) {
    return state
  }
  const { deltaY, itemHeight } = state
  const rowTop = row * itemHeight
  if (rowTop < deltaY) {
    return setDeltaY(state, rowTop)
  }
  const rowsHeight = getRowsHeight(state)
  const rowBottom = rowTop + itemHeight
  if (rowBottom > deltaY + rowsHeight) {
    return setDeltaY(state, rowBottom - rowsHeight)
  }
  return state
}
