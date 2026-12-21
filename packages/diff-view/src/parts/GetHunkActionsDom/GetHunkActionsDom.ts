import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { getRevertBlockDom } from '../GetRevertBlockDom/GetRevertBlockDom.ts'
import { getStageBlockDom } from '../GetStageBlockDom/GetStageBlockDom.ts'

// Revert Block and Stage Block buttons shown on the rows of a hunk.
export const getHunkActionsDom = (hunkIndex: number | undefined): readonly VirtualDomNode[] => {
  if (hunkIndex === undefined) {
    return []
  }
  return [getRevertBlockDom(hunkIndex), getStageBlockDom(hunkIndex)]
}
