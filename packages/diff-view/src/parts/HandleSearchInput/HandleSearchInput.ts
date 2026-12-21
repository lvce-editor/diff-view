import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import { getSearchMatches } from '../GetSearchMatches/GetSearchMatches.ts'
import { revealSearchMatch } from '../RevealSearchMatch/RevealSearchMatch.ts'

// Like VS Code, typing selects the first match from the current position instead of jumping back to the top.
const getFirstMatchIndex = (matches: readonly SearchMatch[], minLineY: number): number => {
  const index = matches.findIndex((match) => match.row >= minLineY)
  return index === -1 ? 0 : index
}

export const setSearchQuery = (state: DiffViewState, searchQuery: string): DiffViewState => {
  const { minLineY } = state
  const nextState = {
    ...state,
    searchMatchIndex: 0,
    searchQuery,
  }
  const matches = getSearchMatches(nextState)
  if (matches.length === 0) {
    return nextState
  }
  const searchMatchIndex = getFirstMatchIndex(matches, minLineY)
  return revealSearchMatch({ ...nextState, searchMatchIndex }, matches[searchMatchIndex])
}

export const handleSearchInput = async (state: DiffViewState, value: string): Promise<DiffViewState> => {
  return setSearchQuery(state, value)
}
