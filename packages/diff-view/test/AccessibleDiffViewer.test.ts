import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import {
  accessibleDiffViewerFocusNextRow,
  accessibleDiffViewerFocusPreviousRow,
  accessibleDiffViewerNext,
  accessibleDiffViewerPrevious,
  closeAccessibleDiffViewer,
} from '../src/parts/AccessibleDiffViewer/AccessibleDiffViewer.ts'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import * as DiffItems from '../src/parts/DiffItems/DiffItems.ts'
import { getAccessibleDiffViewerContent } from '../src/parts/GetAccessibleDiffViewerContent/GetAccessibleDiffViewerContent.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'

const lineCount = 100
const changedRows = [10, 50, 80]

// Each changed row is a deletion followed by an insertion.
const createInlineChanges = (changed: readonly number[]): InlineDiffChange[] => {
  const inlineChanges: InlineDiffChange[] = []
  for (let index = 0; index < lineCount; index++) {
    if (changed.includes(index)) {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 2 }, { leftIndex: index, rightIndex: index, type: 1 })
    } else {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
    }
  }
  return inlineChanges
}

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index}`)
  const linesRight = linesLeft.map((line, index) => (changedRows.includes(index) ? `changed ${index}` : line))
  return {
    ...createDefaultState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    height: 400,
    inlineChanges: createInlineChanges(changedRows),
    itemHeight: 20,
    maxLineY: 20,
    minLineY: 0,
    scrollBarActive: true,
    totalLineCount: lineCount,
    totalLineCountLeft: lineCount,
    totalLineCountRight: lineCount,
    ...overrides,
  }
}

const withCursor = (state: DiffViewState, cursorRowIndex: number): DiffViewState => {
  const { rightEditor } = state
  return { ...state, rightEditor: { ...rightEditor, cursorRowIndex } }
}

const getClassNames = (dom: readonly VirtualDomNode[]): readonly string[] => {
  return dom.map((node) => node.className).filter((className): className is string => typeof className === 'string')
}

test('accessibleDiffViewerNext opens the viewer at the change after the cursor and focuses its header row', (): void => {
  const state = createState()
  const { focusVersion } = state
  const result = accessibleDiffViewerNext(state)
  expect(result).toMatchObject({
    accessibleDiffViewerHunkIndex: 0,
    accessibleDiffViewerRowIndex: 0,
    accessibleDiffViewerVisible: true,
    focus: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    focusVersion: focusVersion + 1,
  })
  // The diff shows the same change as the viewer.
  expect(result.rightEditor.cursorRowIndex).toBe(10)
  expect(result.minLineY).toBe(7)
})

test('accessibleDiffViewerNext from the editor starts at the change after the cursor', (): void => {
  const result = accessibleDiffViewerNext(withCursor(createState(), 10))
  expect(result.accessibleDiffViewerHunkIndex).toBe(1)
  expect(result.rightEditor.cursorRowIndex).toBe(50)
})

test('accessibleDiffViewerNext and accessibleDiffViewerPrevious move between hunks in the viewer and wrap', (): void => {
  const opened = accessibleDiffViewerNext(createState())
  const second = accessibleDiffViewerNext(opened)
  expect(second.accessibleDiffViewerHunkIndex).toBe(1)
  expect(second.rightEditor.cursorRowIndex).toBe(50)
  const third = accessibleDiffViewerNext(second)
  expect(third.accessibleDiffViewerHunkIndex).toBe(2)
  const wrapped = accessibleDiffViewerNext(third)
  expect(wrapped.accessibleDiffViewerHunkIndex).toBe(0)
  const previous = accessibleDiffViewerPrevious(wrapped)
  expect(previous.accessibleDiffViewerHunkIndex).toBe(2)
  expect(previous.rightEditor.cursorRowIndex).toBe(80)
})

test('accessibleDiffViewerPrevious from the editor opens the last change before the cursor', (): void => {
  const result = accessibleDiffViewerPrevious(withCursor(createState(), 60))
  expect(result.accessibleDiffViewerHunkIndex).toBe(1)
  expect(result.accessibleDiffViewerVisible).toBe(true)
})

test('accessibleDiffViewerNext resets the focused row to the header', (): void => {
  const opened = accessibleDiffViewerNext(createState())
  const onRow = accessibleDiffViewerFocusNextRow(opened)
  expect(onRow.accessibleDiffViewerRowIndex).toBe(1)
  expect(accessibleDiffViewerNext(onRow).accessibleDiffViewerRowIndex).toBe(0)
})

test('accessibleDiffViewerNext does nothing for identical files, notices and images', (): void => {
  const identical = createState({ inlineChanges: createInlineChanges([]) })
  expect(accessibleDiffViewerNext(identical)).toBe(identical)
  const notice = createState({ diffNotice: 'tooLarge' })
  expect(accessibleDiffViewerNext(notice)).toBe(notice)
  const image = createState({ renderModeRight: 'image' })
  expect(accessibleDiffViewerPrevious(image)).toBe(image)
})

test('accessibleDiffViewerFocusNextRow and accessibleDiffViewerFocusPreviousRow move focus within the hunk and stop at the ends', (): void => {
  const opened = accessibleDiffViewerNext(createState())
  // Header, 3 context lines, a deletion, an insertion and 3 context lines.
  let state = opened
  for (let index = 0; index < 20; index++) {
    state = accessibleDiffViewerFocusNextRow(state)
  }
  const { accessibleDiffViewerRowIndex, focusVersion } = state
  expect(accessibleDiffViewerRowIndex).toBe(8)
  expect(accessibleDiffViewerFocusNextRow(state)).toBe(state)
  const previous = accessibleDiffViewerFocusPreviousRow(state)
  expect(previous.accessibleDiffViewerRowIndex).toBe(7)
  expect(previous.focusVersion).toBe(focusVersion + 1)
  expect(accessibleDiffViewerFocusPreviousRow(opened)).toBe(opened)
})

test('row navigation does nothing while the viewer is closed', (): void => {
  const state = createState()
  expect(accessibleDiffViewerFocusNextRow(state)).toBe(state)
})

test('closeAccessibleDiffViewer hides the viewer and focuses the editor again', (): void => {
  const opened = accessibleDiffViewerNext(createState())
  const closed = closeAccessibleDiffViewer(opened)
  expect(closed).toMatchObject({
    accessibleDiffViewerVisible: false,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: opened.focusVersion + 1,
  })
  expect(closeAccessibleDiffViewer(closed)).toBe(closed)
})

test('the close button closes the viewer', async (): Promise<void> => {
  const opened = accessibleDiffViewerNext(createState())
  const closed = await handleClickAction(opened, ActionName.CloseAccessibleDiffViewer)
  expect(closed.accessibleDiffViewerVisible).toBe(false)
})

test('getAccessibleDiffViewerContent lists the hunk with context and both line numbers', (): void => {
  const content = getAccessibleDiffViewerContent(createState())
  expect(content).toBeDefined()
  expect(content?.header).toBe('1/3: @@ -8,7 +8,7 @@')
  expect(content?.ariaLabel).toBe('Difference 1 of 3: original line 8, 7 lines changed, modified line 8, 7 lines changed')
  expect(content?.rows.map((row) => [row.originalLine, row.modifiedLine, row.text])).toStrictEqual([
    [8, 8, 'line 7'],
    [9, 9, 'line 8'],
    [10, 10, 'line 9'],
    [11, 0, 'line 10'],
    [0, 11, 'changed 10'],
    [12, 12, 'line 11'],
    [13, 13, 'line 12'],
    [14, 14, 'line 13'],
  ])
  expect(content?.rows.map((row) => row.ariaLabel).slice(2, 5)).toStrictEqual([
    'line 9 original line 10 modified line 10',
    '- line 10 original line 11',
    '+ changed 10 modified line 11',
  ])
})

test('getAccessibleDiffViewerContent describes a pure insertion at the start of the file', (): void => {
  const state = createState({
    contentLeft: 'a\nb',
    contentRight: 'new\n\na\nb',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 1 },
      { leftIndex: 0, rightIndex: 1, type: 1 },
      { leftIndex: 0, rightIndex: 2, type: 0 },
      { leftIndex: 1, rightIndex: 3, type: 0 },
    ],
  })
  const content = getAccessibleDiffViewerContent(state)
  expect(content?.header).toBe('1/1: @@ -1,2 +1,4 @@')
  // An empty line is read as "blank".
  expect(content?.rows[1].ariaLabel).toBe('+ blank modified line 2')
})

test('getAccessibleDiffViewerContent uses the line before the change for an empty side', (): void => {
  const state = createState({
    contentLeft: 'a\nb\nc',
    contentRight: 'a\nc',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 0 },
      { leftIndex: 1, rightIndex: 1, type: 2 },
      { leftIndex: 2, rightIndex: 1, type: 0 },
    ],
  })
  expect(getAccessibleDiffViewerContent(state)?.header).toBe('1/1: @@ -1,3 +1,2 @@')
  const onlyDeletion = createState({
    contentLeft: 'a',
    contentRight: '',
    inlineChanges: [{ leftIndex: 0, rightIndex: 0, type: 2 }],
  })
  expect(getAccessibleDiffViewerContent(onlyDeletion)?.header).toBe('1/1: @@ -1,1 +0,0 @@')
})

test('getAccessibleDiffViewerContent clamps a stale hunk index and returns undefined without changes', (): void => {
  expect(getAccessibleDiffViewerContent(createState({ accessibleDiffViewerHunkIndex: 9 }))?.header).toBe('3/3: @@ -78,7 +78,7 @@')
  expect(getAccessibleDiffViewerContent(createState({ inlineChanges: [] }))).toBeUndefined()
})

test('getDiffEditorVirtualDom renders the viewer below the diff with labelled rows', (): void => {
  const closedDom = getDiffEditorVirtualDom(createState())
  expect(getClassNames(closedDom)).not.toContain(ClassNames.DiffAccessibleViewer)

  const opened = accessibleDiffViewerFocusNextRow(accessibleDiffViewerNext(createState()))
  const dom = getDiffEditorVirtualDom(opened)
  expect(dom[0].childCount).toBe(closedDom[0].childCount + 1)
  const viewerIndex = dom.findIndex((node) => node.className === ClassNames.DiffAccessibleViewer)
  expect(viewerIndex).toBeGreaterThan(0)
  const viewerDom = dom.slice(viewerIndex)
  expect(viewerDom[0]).toMatchObject({ ariaLabel: 'Accessible Diff Viewer', childCount: 2, role: 'group' })
  expect(viewerDom[1]).toMatchObject({ ariaLabel: 'Close', name: ActionName.CloseAccessibleDiffViewer })
  expect(viewerDom[2]).toMatchObject({ childCount: 9, role: 'listbox' })
  const rows = viewerDom.filter((node) => node.role === 'option')
  expect(rows).toHaveLength(9)
  expect(rows[0]).toMatchObject({
    ariaLabel: 'Difference 1 of 3: original line 8, 7 lines changed, modified line 8, 7 lines changed',
    className: 'DiffAccessibleViewerRow DiffAccessibleViewerHeaderRow',
    tabIndex: -1,
  })
  expect(rows[1].className).toBe('DiffAccessibleViewerRow DiffAccessibleViewerRowFocused')
  expect(rows[4].className).toBe('DiffAccessibleViewerRow DiffAccessibleViewerRowDeletion')
  expect(rows[5].className).toBe('DiffAccessibleViewerRow DiffAccessibleViewerRowInsertion')
  const texts = viewerDom.filter((node) => typeof node.text === 'string').map((node) => node.text)
  expect(texts.slice(0, 5)).toStrictEqual(['1/3: @@ -8,7 +8,7 @@', '8', '8', ' ', 'line 7'])
})

test('getDiffEditorVirtualDom renders the viewer in inline mode too', (): void => {
  const opened = accessibleDiffViewerNext(createState({ diffMode: 'inline' }))
  expect(getClassNames(getDiffEditorVirtualDom(opened))).toContain(ClassNames.DiffAccessibleViewer)
})

test('the viewer shows a focusable notice when an edit removed all changes', (): void => {
  const opened = accessibleDiffViewerNext(createState())
  const dom = getDiffEditorVirtualDom({ ...opened, inlineChanges: createInlineChanges([]) })
  const rows = dom.filter((node) => node.role === 'option')
  expect(rows).toHaveLength(1)
  expect(rows[0]).toMatchObject({
    ariaLabel: 'No changes',
    className: 'DiffAccessibleViewerRow DiffAccessibleViewerHeaderRow DiffAccessibleViewerRowFocused',
  })
})

test('DiffItems.isEqual detects viewer changes', (): void => {
  const state = createState()
  expect(DiffItems.isEqual(state, { ...state, accessibleDiffViewerVisible: true })).toBe(false)
  expect(DiffItems.isEqual(state, { ...state, accessibleDiffViewerHunkIndex: 1 })).toBe(false)
  expect(DiffItems.isEqual(state, { ...state, accessibleDiffViewerRowIndex: 1 })).toBe(false)
})
