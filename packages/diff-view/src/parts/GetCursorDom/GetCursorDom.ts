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

export const getSelectionClassName = (index: number): string => {
  return `${ClassNames.DiffEditorSelection}-${index}`
}

const getSelectionNode = (index: number): VirtualDomNode => {
  return {
    childCount: 0,
    className: mergeClassNames(ClassNames.DiffEditorSelection, getSelectionClassName(index)),
    type: VirtualDomElements.Div,
  }
}

// The original side has no cursor, only the highlights of its selection.
export const getSelectionsDom = (selectionRectCount: number): readonly VirtualDomNode[] => {
  if (selectionRectCount === 0) {
    return []
  }
  return [
    {
      childCount: selectionRectCount,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    ...Array.from({ length: selectionRectCount }, (_, index) => getSelectionNode(index)),
  ]
}

// Selection highlights come first, so the cursors are drawn on top of them.
export const getCursorDom = (secondaryCursorCount = 0, selectionRectCount = 0): readonly VirtualDomNode[] => {
  const secondaryCursorNodes = Array.from({ length: secondaryCursorCount }, (_, index) => getSecondaryCursorNode(index))
  const selectionNodes = Array.from({ length: selectionRectCount }, (_, index) => getSelectionNode(index))
  return [
    {
      childCount: selectionRectCount + 1 + secondaryCursorCount,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    ...selectionNodes,
    editorCursorNode,
    ...secondaryCursorNodes,
  ]
}
