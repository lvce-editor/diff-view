import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

const diffSearchHeaderNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffSearchHeader,
  type: VirtualDomElements.Div,
}

const diffSearchMatchCountNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffSearchMatchCount,
  type: VirtualDomElements.Div,
}

// matchIndex is the 0-based current match, or -1 when there are no matches.
export const getDiffSearchHeaderDom = (query: string, matchIndex: number, matchCount: number): readonly VirtualDomNode[] => {
  const widgetClass = matchCount === 0 && query ? 'DiffSearchWidget DiffSearchWidgetNoResults' : 'DiffSearchWidget'
  const current = matchCount === 0 ? 0 : matchIndex + 1

  return [
    diffSearchHeaderNode,
    {
      childCount: 2,
      className: widgetClass,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffSearchInput,
      inputType: 'search',
      onInput: DomEventListenerFunctions.HandleSearchInput,
      placeholder: DiffStrings.search(),
      type: VirtualDomElements.Input,
      value: query,
    },
    diffSearchMatchCountNode,
    text(DiffStrings.searchMatchCount(current, matchCount)),
  ]
}
