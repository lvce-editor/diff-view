import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getDefaultPaneWidths, getPaneSizes } from '../GetPaneWidths/GetPaneWidths.ts'

// Double-clicking the sash resets the split to 50 %, like VS Code's diff editor.
export const handleSashDoubleClick = (state: DiffViewState): DiffViewState => {
  const { height, layout, width } = state
  const { leftWidth, rightWidth } = layout === 'vertical' ? getPaneSizes(height) : getDefaultPaneWidths(width)
  return {
    ...state,
    isResizing: false,
    leftWidth,
    resizeOffsetX: 0,
    resizeOffsetY: 0,
    rightWidth,
  }
}
