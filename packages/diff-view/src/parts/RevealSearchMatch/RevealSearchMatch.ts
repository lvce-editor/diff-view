import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SearchMatch } from '../SearchMatch/SearchMatch.ts'
import { revealColumnRange } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'
import { revealRowInCenter } from '../RevealRowInCenter/RevealRowInCenter.ts'

// Reveals the row of a search match and scrolls its pane horizontally to the match. Inline matches use the single inline pane.
export const revealSearchMatch = (state: DiffViewState, match: SearchMatch): DiffViewState => {
  const { end, row, side, start } = match
  const pane = side === 'left' ? 'left' : 'right'
  return revealColumnRange(revealRowInCenter(state, row), pane, start, end)
}
