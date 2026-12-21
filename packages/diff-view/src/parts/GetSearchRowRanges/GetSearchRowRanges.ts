import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { SearchMatch, SearchSide } from '../SearchMatch/SearchMatch.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const currentMatchClassName = mergeClassNames(ClassNames.DiffSearchMatch, ClassNames.DiffSearchMatchCurrent)

// Returns the highlight ranges of one side for each rendered row, indexed relative to minLineY.
export const getSearchRowRanges = (
  matches: readonly SearchMatch[],
  currentIndex: number,
  side: SearchSide,
  minLineY: number,
  maxLineY: number,
  className = ClassNames.DiffSearchMatch,
): readonly (readonly HighlightRange[])[] => {
  const rowRanges: HighlightRange[][] = []
  for (let index = 0; index < matches.length; index++) {
    const match = matches[index]
    if (match.side !== side || match.row < minLineY || match.row >= maxLineY) {
      continue
    }
    const relativeRow = match.row - minLineY
    rowRanges[relativeRow] ??= []
    rowRanges[relativeRow].push({
      className: index === currentIndex ? currentMatchClassName : className,
      end: match.end,
      start: match.start,
    })
  }
  return rowRanges
}
