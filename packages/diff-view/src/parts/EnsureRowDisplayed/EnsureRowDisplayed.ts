import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { getDiffRowMap } from '../GetDiffRowMap/GetDiffRowMap.ts'
import { setHideUnchangedRegions } from '../SetHideUnchangedRegions/SetHideUnchangedRegions.ts'

// The display row of a line of the modified side, or undefined when the line is inside a collapsed unchanged region.
export const getDisplayRowRight = (state: DiffViewState, rowIndex: number): number | undefined => {
  return getDiffRowMap(state).right.documentToDisplay[rowIndex]
}

// A line inside a collapsed unchanged region has no display row, so the regions are shown first.
export const ensureRowDisplayed = (state: DiffViewState, rowIndex: number): DiffViewState => {
  const { hideUnchangedRegions } = state
  if (!hideUnchangedRegions || getDisplayRowRight(state, rowIndex) !== undefined) {
    return state
  }
  return setHideUnchangedRegions(state, false)
}
