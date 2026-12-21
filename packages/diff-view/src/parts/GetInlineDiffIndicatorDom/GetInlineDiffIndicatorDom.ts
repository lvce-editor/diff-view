import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { InlineDiffRowType, type InlineDiffRow } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const diffEditorIndicatorDeletionClassName = mergeClassNames(ClassNames.DiffEditorIndicator, ClassNames.DiffEditorIndicatorDeletion)
const diffEditorIndicatorInsertionClassName = mergeClassNames(ClassNames.DiffEditorIndicator, ClassNames.DiffEditorIndicatorInsertion)

// Minus sign (U+2212), matching the VS Code diff editor indicator.
const deletionIndicator = '\u{2212}'
const insertionIndicator = '+'

const getIndicatorClassName = (row: InlineDiffRow): string => {
  switch (row.type) {
    case InlineDiffRowType.Deletion:
      return diffEditorIndicatorDeletionClassName
    case InlineDiffRowType.Insertion:
      return diffEditorIndicatorInsertionClassName
    default:
      return ClassNames.DiffEditorIndicator
  }
}

const getIndicatorText = (row: InlineDiffRow): string => {
  switch (row.type) {
    case InlineDiffRowType.Deletion:
      return deletionIndicator
    case InlineDiffRowType.Insertion:
      return insertionIndicator
    default:
      return ''
  }
}

export const getInlineDiffIndicatorDom = (row: InlineDiffRow): readonly VirtualDomNode[] => {
  return [
    {
      childCount: 1,
      className: getIndicatorClassName(row),
      type: VirtualDomElements.Div,
    },
    text(getIndicatorText(row)),
  ]
}
