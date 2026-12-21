import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getOccurrenceSelection, isSameOccurrenceSelection } from '../GetOccurrenceSelection/GetOccurrenceSelection.ts'
import { isReadOnlyMessageVisible } from '../GetReadOnlyMessagePosition/GetReadOnlyMessagePosition.ts'
import { getSelectionRectCount } from '../GetSelectionRectCount/GetSelectionRectCount.ts'

// Wrapped rows carry height classes, which change with the pane widths and the font.
const isWordWrapLayoutEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!oldState.wordWrap && !newState.wordWrap) {
    return true
  }
  return (
    oldState.charWidth === newState.charWidth &&
    oldState.gutterWidthVariable === newState.gutterWidthVariable &&
    oldState.leftWidth === newState.leftWidth &&
    oldState.rightWidth === newState.rightWidth &&
    oldState.width === newState.width
  )
}

export const isEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  return (
    oldState.accessibleDiffViewerHunkIndex === newState.accessibleDiffViewerHunkIndex &&
    oldState.accessibleDiffViewerRowIndex === newState.accessibleDiffViewerRowIndex &&
    oldState.accessibleDiffViewerVisible === newState.accessibleDiffViewerVisible &&
    oldState.ariaAnnouncement === newState.ariaAnnouncement &&
    oldState.contentLeft === newState.contentLeft &&
    oldState.contentRight === newState.contentRight &&
    oldState.deltaY === newState.deltaY &&
    oldState.diffMode === newState.diffMode &&
    oldState.goToLineValue === newState.goToLineValue &&
    oldState.goToLineVisible === newState.goToLineVisible &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    // Edits update the text first and the diff and highlighting later, so compare those results too.
    oldState.inlineChanges === newState.inlineChanges &&
    oldState.lineNumbers === newState.lineNumbers &&
    oldState.layout === newState.layout &&
    oldState.maxLineY === newState.maxLineY &&
    oldState.minLineY === newState.minLineY &&
    isReadOnlyMessageVisible(oldState) === isReadOnlyMessageVisible(newState) &&
    oldState.renderIndicators === newState.renderIndicators &&
    oldState.searchMatchIndex === newState.searchMatchIndex &&
    oldState.searchQuery === newState.searchQuery &&
    oldState.searchVisible === newState.searchVisible &&
    oldState.secondaryCursorsRight.length === newState.secondaryCursorsRight.length &&
    // Each visible line of the selection is highlighted by its own element.
    getSelectionRectCount(oldState) === getSelectionRectCount(newState) &&
    getSelectionRectCount(oldState, 'left') === getSelectionRectCount(newState, 'left') &&
    // Occurrence highlights follow the selected word, which can change while the rectangle count stays the same.
    isSameOccurrenceSelection(getOccurrenceSelection(oldState), getOccurrenceSelection(newState)) &&
    oldState.showWhitespace === newState.showWhitespace &&
    oldState.tokenizedLinesLeft === newState.tokenizedLinesLeft &&
    oldState.tokenizedLinesRight === newState.tokenizedLinesRight &&
    oldState.visibleLinesLeft === newState.visibleLinesLeft &&
    oldState.visibleLinesRight === newState.visibleLinesRight &&
    oldState.wordWrap === newState.wordWrap &&
    isWordWrapLayoutEqual(oldState, newState)
  )
}
