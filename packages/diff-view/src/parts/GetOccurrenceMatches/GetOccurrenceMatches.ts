import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import { createWordRegExp } from '../FindMatchesInText/FindMatchesInText.ts'
import { getOccurrenceSelection, isSameOccurrenceSelection, type OccurrenceSelection } from '../GetOccurrenceSelection/GetOccurrenceSelection.ts'
import { getMatchesWithRegExp, type MatchExclusion } from '../GetSearchMatches/GetSearchMatches.ts'

const noMatches: readonly SearchMatch[] = []

// The selected instance is not highlighted: the card asks for the other occurrences.
const excludeSelectedInstance = (selection: OccurrenceSelection): MatchExclusion => {
  return (side, line, start) => side === selection.side && line === selection.line && start === selection.start
}

interface OccurrenceCache {
  readonly matches: readonly SearchMatch[]
  readonly selection: OccurrenceSelection
  readonly state: DiffViewState
}

const cache: { value: OccurrenceCache | undefined } = { value: undefined }

// Only the content and display fields change the matches; search and cursor fields do not.
const isSameContent = (a: DiffViewState, b: DiffViewState): boolean => {
  return (
    a.contentLeft === b.contentLeft &&
    a.contentRight === b.contentRight &&
    a.diffMode === b.diffMode &&
    a.errorLeftMessage === b.errorLeftMessage &&
    a.errorRightMessage === b.errorRightMessage &&
    a.hideUnchangedRegions === b.hideUnchangedRegions &&
    a.inlineChanges === b.inlineChanges &&
    a.renderModeLeft === b.renderModeLeft &&
    a.renderModeRight === b.renderModeRight
  )
}

// Whole-word, case-sensitive occurrences of the word selected on either side, in the same order as search matches.
export const getOccurrenceMatches = (state: DiffViewState): readonly SearchMatch[] => {
  const selection = getOccurrenceSelection(state)
  if (!selection) {
    return noMatches
  }
  const cached = cache.value
  if (cached && isSameContent(cached.state, state) && isSameOccurrenceSelection(cached.selection, selection)) {
    return cached.matches
  }
  const regExp = createWordRegExp(selection.word)
  const matches = regExp ? getMatchesWithRegExp(state, regExp, excludeSelectedInstance(selection)) : noMatches
  cache.value = { matches, selection, state }
  return matches
}
