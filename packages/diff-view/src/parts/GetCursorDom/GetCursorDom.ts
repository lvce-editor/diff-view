import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const editorCursorNode: VirtualDomNode = {
  childCount: 0,
  className: mergeClassNames(ClassNames.EditorCursor, ClassNames.EditorCursorRight),
  type: VirtualDomElements.Div,
}

export const getSecondaryCursorClassName = (index: number): string => {
  return `${ClassNames.EditorCursorSecondary}-${index}`
}

const getSecondaryCursorNode = (index: number): VirtualDomNode => {
  return {
    childCount: 0,
    className: mergeClassNames(
      ClassNames.EditorCursor,
      ClassNames.EditorCursorRight,
      ClassNames.EditorCursorSecondary,
      getSecondaryCursorClassName(index),
    ),
    type: VirtualDomElements.Div,
  }
}

export const getCursorDom = (secondaryCursorCount = 0): readonly VirtualDomNode[] => {
  const secondaryCursorNodes = Array.from({ length: secondaryCursorCount }, (_, index) => getSecondaryCursorNode(index))
  return [
    {
      childCount: 1 + secondaryCursorCount,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    editorCursorNode,
    ...secondaryCursorNodes,
  ]
}
