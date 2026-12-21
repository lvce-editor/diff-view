import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const diffScrollBarNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.DiffScrollBar,
  type: VirtualDomElements.Div,
}

const diffScrollBarThumbNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.DiffScrollBarThumb,
  name: 'scrollBarThumb',
  onPointerDown: DomEventListenerFunctions.HandleScrollBarPointerDown,
  type: VirtualDomElements.Div,
}

const getSearchMarkerDom = (marker: number): VirtualDomNode => {
  return {
    childCount: 0,
    className: mergeClassNames(ClassNames.DiffScrollBarSearchMarker, `${ClassNames.DiffScrollBarSearchMarker}-${marker}`),
    type: VirtualDomElements.Div,
  }
}

// searchMarkers come from getSearchScrollBarMarkers; RenderCss positions them.
export const getScrollBarDom = (searchMarkers: readonly number[] = []): readonly VirtualDomNode[] => {
  return [
    diffScrollBarNode,
    {
      childCount: searchMarkers.length,
      className: ClassNames.DiffScrollBarTrack,
      name: 'scrollBarTrack',
      onPointerDown: DomEventListenerFunctions.HandleScrollBarPointerDown,
      type: VirtualDomElements.Div,
    },
    ...searchMarkers.map(getSearchMarkerDom),
    diffScrollBarThumbNode,
  ]
}
