import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

export const isEqual = (oldState: DiffViewState, newState: DiffViewState): boolean => {
  return (
    oldState.contentLeft === newState.contentLeft &&
    oldState.contentRight === newState.contentRight &&
    oldState.deltaY === newState.deltaY &&
    oldState.diffMode === newState.diffMode &&
    oldState.hideUnchangedRegions === newState.hideUnchangedRegions &&
    oldState.lineNumbers === newState.lineNumbers &&
    oldState.layout === newState.layout &&
    oldState.maxLineY === newState.maxLineY &&
    oldState.minLineY === newState.minLineY &&
    oldState.searchMatchIndex === newState.searchMatchIndex &&
    oldState.searchQuery === newState.searchQuery &&
    oldState.searchVisible === newState.searchVisible &&
    oldState.showWhitespace === newState.showWhitespace
  )
}
