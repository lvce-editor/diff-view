import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { selectSearchMatch } from '../FindNextMatch/FindNextMatch.ts'

export const findPreviousMatch = (state: DiffViewState): DiffViewState => {
  return selectSearchMatch(state, (currentIndex, matchCount) => (currentIndex - 1 + matchCount) % matchCount)
}
