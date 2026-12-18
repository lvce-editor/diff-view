import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { getLineDom } from './GetLineDom/GetLineDom.ts'

// revertRows maps a visible line index to the hunk whose revert action is shown on that row.
export const getVisibleLinesDom = (
  visibleLines: readonly VisibleLine[],
  revertRows: readonly (number | undefined)[] = [],
): readonly VirtualDomNode[] => {
  return visibleLines.flatMap((line, index) => getLineDom(line, revertRows[index]))
}
