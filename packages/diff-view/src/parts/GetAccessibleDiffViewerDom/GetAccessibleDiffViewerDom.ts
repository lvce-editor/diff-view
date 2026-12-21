import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaRoles, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { AccessibleDiffViewerRow } from '../GetAccessibleDiffViewerContent/GetAccessibleDiffViewerContent.ts'
import * as ActionName from '../ActionName/ActionName.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getAccessibleDiffViewerContent, getAccessibleDiffViewerRowCount } from '../GetAccessibleDiffViewerContent/GetAccessibleDiffViewerContent.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

const lineNumberNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffAccessibleViewerLineNumber,
  type: VirtualDomElements.Span,
}

const signNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffAccessibleViewerSign,
  type: VirtualDomElements.Span,
}

const textNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffAccessibleViewerText,
  type: VirtualDomElements.Span,
}

const getTypeClassName = (type: number): string => {
  switch (type) {
    case InlineDiffChangeType.Deletion:
      return ClassNames.DiffAccessibleViewerRowDeletion
    case InlineDiffChangeType.Insertion:
      return ClassNames.DiffAccessibleViewerRowInsertion
    default:
      return ''
  }
}

const getSign = (type: number): string => {
  switch (type) {
    case InlineDiffChangeType.Deletion:
      return '-'
    case InlineDiffChangeType.Insertion:
      return '+'
    default:
      return ' '
  }
}

const getLineNumberText = (line: number): string => {
  return line > 0 ? String(line) : ''
}

// Rows are focused programmatically (tabIndex -1); the focused row is the target of RenderFocus.
const getRowNode = (className: string, ariaLabel: string, focused: boolean, childCount: number): VirtualDomNode => {
  return {
    ariaLabel,
    ariaSelected: focused,
    childCount,
    className: mergeClassNames(ClassNames.DiffAccessibleViewerRow, className, focused ? ClassNames.DiffAccessibleViewerRowFocused : ''),
    role: AriaRoles.Option,
    tabIndex: -1,
    type: VirtualDomElements.Div,
  }
}

const getLineRowDom = (row: AccessibleDiffViewerRow, focused: boolean): readonly VirtualDomNode[] => {
  return [
    getRowNode(getTypeClassName(row.type), row.ariaLabel, focused, 4),
    lineNumberNode,
    text(getLineNumberText(row.originalLine)),
    lineNumberNode,
    text(getLineNumberText(row.modifiedLine)),
    signNode,
    text(getSign(row.type)),
    textNode,
    text(row.text),
  ]
}

const getRowsDom = (state: DiffViewState): readonly VirtualDomNode[] => {
  const { accessibleDiffViewerRowIndex } = state
  const content = getAccessibleDiffViewerContent(state)
  if (!content) {
    const noChanges = DiffStrings.accessibleDiffViewerNoChanges()
    return [getRowNode(ClassNames.DiffAccessibleViewerHeaderRow, noChanges, true, 1), text(noChanges)]
  }
  const { ariaLabel, header, rows } = content
  // A stale row index (for example after an edit shortened the hunk) focuses the last row.
  const focusedRow = Math.min(accessibleDiffViewerRowIndex, rows.length)
  return [
    getRowNode(ClassNames.DiffAccessibleViewerHeaderRow, ariaLabel, focusedRow === 0, 1),
    text(header),
    ...rows.flatMap((row, index) => getLineRowDom(row, focusedRow === index + 1)),
  ]
}

const getAccessibleDiffViewerDom = (state: DiffViewState): readonly VirtualDomNode[] => {
  return [
    {
      ariaLabel: DiffStrings.accessibleDiffViewer(),
      childCount: 2,
      className: ClassNames.DiffAccessibleViewer,
      role: AriaRoles.Group,
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: DiffStrings.close(),
      childCount: 0,
      className: ClassNames.DiffAccessibleViewerClose,
      name: ActionName.CloseAccessibleDiffViewer,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: DiffStrings.close(),
      type: VirtualDomElements.Button,
    },
    {
      ariaLabel: DiffStrings.accessibleDiffViewer(),
      childCount: getAccessibleDiffViewerRowCount(state),
      className: ClassNames.DiffAccessibleViewerRows,
      role: AriaRoles.ListBox,
      type: VirtualDomElements.Div,
    },
    ...getRowsDom(state),
  ]
}

// Like VS Code's accessible diff viewer (F7), a panel docked to the bottom of the diff lists the
// lines of one hunk with both line numbers. It overlays the diff as the last child of the root,
// so the rows keep their layout.
export const withAccessibleDiffViewerDom = (state: DiffViewState, dom: readonly VirtualDomNode[]): readonly VirtualDomNode[] => {
  const { accessibleDiffViewerVisible } = state
  if (!accessibleDiffViewerVisible || dom.length === 0) {
    return dom
  }
  const [root, ...rest] = dom
  return [{ ...root, childCount: root.childCount + 1 }, ...rest, ...getAccessibleDiffViewerDom(state)]
}
