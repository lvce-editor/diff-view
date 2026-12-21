import type { Hunk } from '../Hunk/Hunk.ts'

// Hunks touching the given modified-side row. A pure deletion has no modified lines,
// so it is attributed to the row that follows the removed block.
export const getHunksAtRow = (hunks: readonly Hunk[], rowIndex: number): readonly Hunk[] => {
  return hunks.filter((hunk) => {
    if (hunk.rightEnd > hunk.rightStart) {
      return rowIndex >= hunk.rightStart && rowIndex < hunk.rightEnd
    }
    return rowIndex === hunk.rightStart
  })
}
