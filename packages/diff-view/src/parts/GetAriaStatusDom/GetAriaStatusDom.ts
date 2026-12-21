import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaLive, AriaRoles, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'

const ariaStatusNode: VirtualDomNode = {
  ariaLive: AriaLive.Polite,
  childCount: 1,
  className: ClassNames.DiffEditorAriaStatus,
  role: AriaRoles.Status,
  type: VirtualDomElements.Div,
}

// Visually hidden live region. It is always rendered so screen readers observe the text change
// when change navigation updates the announcement.
export const getAriaStatusDom = (announcement: string): readonly VirtualDomNode[] => {
  return [ariaStatusNode, text(announcement)]
}
