import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'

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
    oldState.maxLineY === newState.maxLineY &&
    oldState.minLineY === newState.minLineY &&
    oldState.rightEditor.cursorColumnIndex === newState.rightEditor.cursorColumnIndex &&
    oldState.rightEditor.cursorRowIndex === newState.rightEditor.cursorRowIndex &&
    oldState.rightWidth === newState.rightWidth &&
    oldState.scrollBarBackgroundImage === newState.scrollBarBackgroundImage &&
    oldState.scrollBarHeight === newState.scrollBarHeight &&
    isSearchMarkerCssEqual(oldState, newState) &&
    oldState.totalLineCount === newState.totalLineCount &&
    getDiffRowMap(oldState).right.documentToDisplay[oldState.rightEditor.cursorRowIndex] ===
      getDiffRowMap(newState).right.documentToDisplay[newState.rightEditor.cursorRowIndex]
  )
}
