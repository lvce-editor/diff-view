import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

const leftScrollBarNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorHorizontalScrollBar,
  onPointerDown: DomEventListenerFunctions.HandleHorizontalScrollBarPointerDownLeft,
  type: VirtualDomElements.Div,
}

const rightScrollBarNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorHorizontalScrollBar,
  onPointerDown: DomEventListenerFunctions.HandleHorizontalScrollBarPointerDownRight,
  type: VirtualDomElements.Div,
}

const thumbNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.DiffEditorHorizontalScrollBarThumb,
  type: VirtualDomElements.Div,
}

// RenderCss sizes the bar and its thumb and hides the bar when the pane does not overflow.
export const getHorizontalScrollBarDom = (pane: HorizontalScrollPane): readonly VirtualDomNode[] => {
  return [pane === 'left' ? leftScrollBarNode : rightScrollBarNode, thumbNode]
}
