import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'

const lineEndingNoticeNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffLineEndingNotice,
  type: VirtualDomElements.Div,
}

export const getLineEndingNoticeDom = (notice: string): readonly VirtualDomNode[] => {
  return [lineEndingNoticeNode, text(notice)]
}
