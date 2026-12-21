import type { Hunk } from '../Hunk/Hunk.ts'

// Replaces the modified-side lines of each hunk with its original-side lines.
// Hunks are applied from the bottom up so that earlier right-side indices stay valid.
export const revertHunks = (contentLeft: string, contentRight: string, hunks: readonly Hunk[]): string => {
  if (hunks.length === 0) {
    return contentRight
  }
  const linesLeft = contentLeft.split('\n')
  const linesRight = contentRight.split('\n')
  const ordered = hunks.toSorted((a, b) => b.rightStart - a.rightStart)
  for (const hunk of ordered) {
    const replacement = linesLeft.slice(hunk.leftStart, hunk.leftEnd)
    linesRight.splice(hunk.rightStart, hunk.rightEnd - hunk.rightStart, ...replacement)
  }
  return linesRight.join('\n')
}
