import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'

const withInputValue = (dom: readonly VirtualDomNode[], className: string, value: string): readonly VirtualDomNode[] => {
  const index = dom.findIndex((node) => node.className === className)
  if (index === -1 || dom[index].value === value) {
    return dom
  }
  return dom.with(index, { ...dom[index], value })
}

/**
A value typed into the search or go to line input is already shown by that
element. The old dom is treated as having it too, so no patch sets the value
again. When keys arrive faster than renders, such a patch would carry an older
value and remove the keys typed in the meantime.
*/
const getRenderedDom = (oldState: DiffViewState, newState: DiffViewState): readonly VirtualDomNode[] => {
  const { goToLineInputSource, goToLineValue, searchInputSource, searchQuery } = newState
  let dom = renderItems(oldState, oldState)[2]
  if (searchInputSource === InputSource.User) {
    dom = withInputValue(dom, ClassNames.DiffSearchInput, searchQuery)
  }
  if (goToLineInputSource === InputSource.User) {
    dom = withInputValue(dom, ClassNames.DiffGoToLineInput, goToLineValue)
  }
  return dom
}

export const renderIncremental = (oldState: DiffViewState, newState: DiffViewState): RenderCommand => {
  const oldDom = getRenderedDom(oldState, newState)
  const newDom = renderItems(newState, newState)[2]
  const patches = diffTree(oldDom, newDom)
  const { id } = newState
  return ['Viewlet.setPatches', id, patches]
}
