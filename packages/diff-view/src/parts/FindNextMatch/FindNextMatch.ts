import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getSearchMatches } from '../GetSearchMatches/GetSearchMatches.ts'
import { getSearchMatchIndex } from '../GetSearchMatchIndex/GetSearchMatchIndex.ts'
import { revealRow } from '../RevealSearchMatch/RevealSearchMatch.ts'

export const selectSearchMatch = (state: DiffViewState, getNextIndex: (currentIndex: number, matchCount: number) => number): DiffViewState => {
  const { searchMatchIndex: storedIndex } = state
  const matches = getSearchMatches(state)
  if (matches.length === 0) {
    return state
  }
  const currentIndex = getSearchMatchIndex(storedIndex, matches.length)
  const searchMatchIndex = getNextIndex(currentIndex, matches.length)
  return revealRow({ ...state, searchMatchIndex }, matches[searchMatchIndex].row)
}

export const findNextMatch = (state: DiffViewState): DiffViewState => {
  return selectSearchMatch(state, (currentIndex, matchCount) => (currentIndex + 1) % matchCount)
}
