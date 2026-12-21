import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { getLineDom } from './GetLineDom/GetLineDom.ts'

// revertRows maps a visible line index to the hunk whose revert action is shown on that row.
export const getVisibleLinesDom = (
  visibleLines: readonly VisibleLine[],
  revertRows: readonly (number | undefined)[] = [],
  searchRanges: readonly (readonly HighlightRange[] | undefined)[] = [],
  rowLineCounts: readonly number[] = [],
): readonly VirtualDomNode[] => {
  return visibleLines.flatMap((line, index) => getLineDom(line, revertRows[index], searchRanges[index], rowLineCounts[index]))
}
