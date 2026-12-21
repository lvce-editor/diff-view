import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { getHorizontalScrollMetrics } from '../GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'

const hasActiveSearch = (state: DiffViewState): boolean => {
  const { searchQuery, searchVisible } = state
  return searchVisible && searchQuery !== ''
}

// Search scroll bar markers are positioned through generated CSS classes.
const isSearchMarkerCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!hasActiveSearch(oldState) && !hasActiveSearch(newState)) {
    return true
  }
  return (
    oldState.contentLeft === newState.contentLeft &&
    oldState.contentRight === newState.contentRight &&
    oldState.diffMode === newState.diffMode &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges &&
    oldState.searchQuery === newState.searchQuery &&
    oldState.searchVisible === newState.searchVisible
  )
}

const isHorizontalScrollCssEqual = (oldState: DiffViewState, newState: DiffViewState, pane: HorizontalScrollPane): boolean => {
  const oldMetrics = getHorizontalScrollMetrics(oldState, pane)
  const newMetrics = getHorizontalScrollMetrics(newState, pane)
  return (
    oldMetrics.deltaX === newMetrics.deltaX &&
    oldMetrics.gutterWidth === newMetrics.gutterWidth &&
    oldMetrics.maxDeltaX === newMetrics.maxDeltaX &&
    oldMetrics.overlayWidth === newMetrics.overlayWidth &&
    oldMetrics.thumbLeft === newMetrics.thumbLeft &&
    oldMetrics.thumbWidth === newMetrics.thumbWidth &&
    oldMetrics.viewportWidth === newMetrics.viewportWidth
  )
}

// Wrapped row heights and the wrapped cursor position depend on the row text and the pane widths.
const isWordWrapCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!oldState.wordWrap && !newState.wordWrap) {
    return true
  }
  return (
    oldState.wordWrap === newState.wordWrap &&
    oldState.contentLeft === newState.contentLeft &&
    oldState.contentRight === newState.contentRight &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges &&
    oldState.lineNumbers === newState.lineNumbers &&
    oldState.renderIndicators === newState.renderIndicators &&
    oldState.visibleLinesLeft === newState.visibleLinesLeft &&
    oldState.visibleLinesRight === newState.visibleLinesRight &&
    oldState.width === newState.width
  )
}

// Secondary cursors are positioned like the primary cursor, by document position and display row.
const areSecondaryCursorsCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  const oldCursors = oldState.secondaryCursorsRight
  const newCursors = newState.secondaryCursorsRight
  if (oldCursors.length === 0 && newCursors.length === 0) {
    return true
  }
  if (oldCursors.length !== newCursors.length) {
    return false
  }
  const oldRowMap = getDiffRowMap(oldState).right.documentToDisplay
  const newRowMap = getDiffRowMap(newState).right.documentToDisplay
  return oldCursors.every((oldCursor, index) => {
    const newCursor = newCursors[index]
    return (
      oldCursor.cursorColumnIndex === newCursor.cursorColumnIndex &&
      oldCursor.cursorRowIndex === newCursor.cursorRowIndex &&
      oldRowMap[oldCursor.cursorRowIndex] === newRowMap[newCursor.cursorRowIndex]
    )
  })
}

// Selection highlights span the rows between the anchor and the cursor; the cursor itself is compared below.
const isSelectionCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!oldState.selectionAnchorRight && !newState.selectionAnchorRight) {
    return true
  }
  return (
    oldState.selectionAnchorRight === newState.selectionAnchorRight &&
    oldState.contentRight === newState.contentRight &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges &&
    oldState.secondaryCursorsRight.length === newState.secondaryCursorsRight.length
  )
}

// The original side's selection is drawn from its anchor to leftEditor.
const isSelectionLeftCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!oldState.selectionAnchorLeft && !newState.selectionAnchorLeft) {
    return true
  }
  return (
    oldState.selectionAnchorLeft === newState.selectionAnchorLeft &&
    oldState.leftEditor.cursorColumnIndex === newState.leftEditor.cursorColumnIndex &&
    oldState.leftEditor.cursorRowIndex === newState.leftEditor.cursorRowIndex &&
    oldState.contentLeft === newState.contentLeft &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges
  )
}

// The read-only message is positioned at the cursor of the original side where the edit was attempted.
const isReadOnlyMessageCssEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  if (!oldState.readOnlyMessage && !newState.readOnlyMessage) {
    return true
  }
  return (
    oldState.readOnlyMessage === newState.readOnlyMessage &&
    oldState.focus === newState.focus &&
    oldState.leftEditor.cursorColumnIndex === newState.leftEditor.cursorColumnIndex &&
    oldState.leftEditor.cursorRowIndex === newState.leftEditor.cursorRowIndex &&
    oldState.contentLeft === newState.contentLeft &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges
  )
}

export const isEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  return (
    oldState.charWidth === newState.charWidth &&
    oldState.deltaY === newState.deltaY &&
    oldState.diffMode === newState.diffMode &&
    oldState.finalDeltaY === newState.finalDeltaY &&
    oldState.fontFamily === newState.fontFamily &&
    oldState.fontSize === newState.fontSize &&
    oldState.gutterWidthVariable === newState.gutterWidthVariable &&
    oldState.height === newState.height &&
    oldState.itemHeight === newState.itemHeight &&
    oldState.letterSpacing === newState.letterSpacing &&
    oldState.layout === newState.layout &&
    oldState.leftWidth === newState.leftWidth &&
    isHorizontalScrollCssEqual(oldState, newState, 'left') &&
    isHorizontalScrollCssEqual(oldState, newState, 'right') &&
    oldState.maxLineY === newState.maxLineY &&
    oldState.minLineY === newState.minLineY &&
    oldState.rightEditor.cursorColumnIndex === newState.rightEditor.cursorColumnIndex &&
    oldState.rightEditor.cursorRowIndex === newState.rightEditor.cursorRowIndex &&
    oldState.rightWidth === newState.rightWidth &&
    oldState.scrollBarBackgroundImage === newState.scrollBarBackgroundImage &&
    oldState.scrollBarHeight === newState.scrollBarHeight &&
    isSearchMarkerCssEqual(oldState, newState) &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.inlineChanges === newState.inlineChanges &&
    oldState.visibleLinesRight === newState.visibleLinesRight &&
    oldState.totalLineCount === newState.totalLineCount &&
    isWordWrapCssEqual(oldState, newState) &&
    getDiffRowMap(oldState).right.documentToDisplay[oldState.rightEditor.cursorRowIndex] ===
      getDiffRowMap(newState).right.documentToDisplay[newState.rightEditor.cursorRowIndex] &&
    areSecondaryCursorsCssEqual(oldState, newState) &&
    isSelectionCssEqual(oldState, newState) &&
    isSelectionLeftCssEqual(oldState, newState) &&
    isReadOnlyMessageCssEqual(oldState, newState)
  )
}
