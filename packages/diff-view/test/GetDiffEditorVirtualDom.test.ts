import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { getHorizontalScrollBarDom } from '../src/parts/GetHorizontalScrollBarDom/GetHorizontalScrollBarDom.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'

test('getDiffEditorVirtualDom renders left and right lines inside EditorRow wrappers', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before-content\nsecond-before',
    contentRight: 'after-content\nsecond-after',
    maxLineY: 2,
    totalLineCount: 2,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result).toEqual([
    {
      childCount: 4,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 3,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`,
      onClick: DomEventListenerFunctions.HandleClickLeftSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('2'),
    {
      childCount: 2,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('before-content'),
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('second-before'),
    ...getHorizontalScrollBarDom('left'),
    {
      childCount: 0,
      className: `${ClassNames.Sash} ${ClassNames.SashVertical}`,
      name: 'sash',
      onPointerDown: 11,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 5,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight}`,
      onClick: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('2'),
    {
      childCount: 2,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('after-content'),
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('second-after'),
    ...getHorizontalScrollBarDom('right'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: `${ClassNames.EditorCursor} ${ClassNames.EditorCursorRight}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorInputWrapper,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffEditorInput,
      name: InputName.DiffEditorInput,
      onInput: DomEventListenerFunctions.HandleInput,
      selectionEnd: 0,
      selectionStart: 0,
      type: VirtualDomElements.TextArea,
      value: '',
    },
    {
      childCount: 5,
      className: ClassNames.DiffEditorButtons,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    text('Open File'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSwapSides,
      name: ActionName.SwapSides,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Swap Sides',
      type: VirtualDomElements.Button,
    },
    text('Swap Sides'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorCollapseUnchangedToggle,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Collapse unchanged regions',
      type: VirtualDomElements.Button,
    },
    text('Collapse unchanged regions'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorWhitespaceToggle,
      name: ActionName.ToggleWhitespace,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Show whitespace',
      type: VirtualDomElements.Button,
    },
    text('Show whitespace'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorModeToggle,
      name: ActionName.ToggleDiffMode,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Switch to Inline diff',
      type: VirtualDomElements.Button,
    },
    text('Inline'),
  ])
})

test('getDiffEditorVirtualDom omits line number gutters when disabled in state', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before-content',
    contentRight: 'after-content',
    lineNumbers: false,
    maxLineY: 1,
    totalLineCount: 1,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result).toEqual([
    {
      childCount: 4,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`,
      onClick: DomEventListenerFunctions.HandleClickLeftSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('before-content'),
    ...getHorizontalScrollBarDom('left'),
    {
      childCount: 0,
      className: `${ClassNames.Sash} ${ClassNames.SashVertical}`,
      name: 'sash',
      onPointerDown: 11,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 4,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight}`,
      onClick: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('after-content'),
    ...getHorizontalScrollBarDom('right'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: `${ClassNames.EditorCursor} ${ClassNames.EditorCursorRight}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorInputWrapper,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffEditorInput,
      name: InputName.DiffEditorInput,
      onInput: DomEventListenerFunctions.HandleInput,
      selectionEnd: 0,
      selectionStart: 0,
      type: VirtualDomElements.TextArea,
      value: '',
    },
    {
      childCount: 5,
      className: ClassNames.DiffEditorButtons,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    text('Open File'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSwapSides,
      name: ActionName.SwapSides,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Swap Sides',
      type: VirtualDomElements.Button,
    },
    text('Swap Sides'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorCollapseUnchangedToggle,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Collapse unchanged regions',
      type: VirtualDomElements.Button,
    },
    text('Collapse unchanged regions'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorWhitespaceToggle,
      name: ActionName.ToggleWhitespace,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Show whitespace',
      type: VirtualDomElements.Button,
    },
    text('Show whitespace'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorModeToggle,
      name: ActionName.ToggleDiffMode,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Switch to Inline diff',
      type: VirtualDomElements.Button,
    },
    text('Inline'),
  ])
})

test('getDiffEditorVirtualDom renders the hidden right editor input for text panes', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before-content',
    contentRight: 'after-content',
    inputValue: 'typed',
    maxLineY: 1,
    totalLineCount: 1,
  })

  expect(result).toContainEqual({
    childCount: 1,
    className: ClassNames.DiffEditorInputWrapper,
    type: VirtualDomElements.Div,
  })
  expect(result).toContainEqual({
    childCount: 0,
    className: ClassNames.DiffEditorInput,
    name: InputName.DiffEditorInput,
    onInput: DomEventListenerFunctions.HandleInput,
    selectionEnd: 5,
    selectionStart: 5,
    type: VirtualDomElements.TextArea,
    value: 'typed',
  })
})

test('getDiffEditorVirtualDom does not render search by default', (): void => {
  const result = getDiffEditorVirtualDom(createDefaultState())

  expect(result).not.toContainEqual({
    childCount: 1,
    className: ClassNames.DiffSearchHeader,
    type: VirtualDomElements.Div,
  })
  expect(result).not.toContainEqual({
    childCount: 0,
    className: ClassNames.DiffSearchInput,
    inputType: 'search',
    onInput: DomEventListenerFunctions.HandleSearchInput,
    placeholder: 'Search',
    type: VirtualDomElements.Input,
    value: '',
  })
})

test('getDiffEditorVirtualDom renders search when visible', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    searchVisible: true,
  })

  expect(result[0]).toEqual({
    childCount: 3,
    className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal} ${ClassNames.DiffEditorWithSearch}`,
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    onWheel: DomEventListenerFunctions.HandleWheel,
    type: VirtualDomElements.Div,
  })
  expect(result).toContainEqual({
    childCount: 1,
    className: ClassNames.DiffSearchHeader,
    type: VirtualDomElements.Div,
  })
  expect(result).toContainEqual({
    childCount: 0,
    className: ClassNames.DiffSearchInput,
    inputType: 'search',
    onInput: DomEventListenerFunctions.HandleSearchInput,
    placeholder: 'Search',
    type: VirtualDomElements.Input,
    value: '',
  })
  expect(result).toContainEqual({
    childCount: 3,
    className: `${ClassNames.DiffEditorBody} ${ClassNames.DiffEditorHorizontal}`,
    type: VirtualDomElements.Div,
  })
})

test('getDiffEditorVirtualDom marks the whitespace toggle active when showWhitespace is true', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    showWhitespace: true,
  })

  expect(result).toContainEqual({
    childCount: 1,
    className: `${ClassNames.DiffEditorWhitespaceToggle} ${ClassNames.DiffEditorWhitespaceToggleActive}`,
    name: ActionName.ToggleWhitespace,
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: 'Hide whitespace',
    type: VirtualDomElements.Button,
  })
})

test('getDiffEditorVirtualDom renders image panes when render mode is image', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'ignored-left-content',
    contentRight: 'after-content',
    imageSrcLeft: 'blob:before.png',
    maxLineY: 1,
    renderModeLeft: 'image',
    totalLineCount: 1,
    uriLeft: '/tmp/before.png',
    uriRight: '/tmp/after.txt',
  })

  expect(result).toEqual([
    {
      childCount: 4,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`,
      onClick: DomEventListenerFunctions.HandleClickLeftSide,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.ImageContent,
      type: VirtualDomElements.Div,
    },
    {
      alt: '/tmp/before.png',
      childCount: 0,
      className: ClassNames.ImageElement,
      src: 'blob:before.png',
      type: VirtualDomElements.Img,
    },
    {
      childCount: 0,
      className: `${ClassNames.Sash} ${ClassNames.SashVertical}`,
      name: 'sash',
      onPointerDown: 11,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 4,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight}`,
      onClick: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('after-content'),
    ...getHorizontalScrollBarDom('right'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSelections,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: `${ClassNames.EditorCursor} ${ClassNames.EditorCursorRight}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorInputWrapper,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.DiffEditorInput,
      name: InputName.DiffEditorInput,
      onInput: DomEventListenerFunctions.HandleInput,
      selectionEnd: 0,
      selectionStart: 0,
      type: VirtualDomElements.TextArea,
      value: '',
    },
    {
      childCount: 5,
      className: ClassNames.DiffEditorButtons,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    text('Open File'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSwapSides,
      name: ActionName.SwapSides,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Swap Sides',
      type: VirtualDomElements.Button,
    },
    text('Swap Sides'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorCollapseUnchangedToggle,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Collapse unchanged regions',
      type: VirtualDomElements.Button,
    },
    text('Collapse unchanged regions'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorWhitespaceToggle,
      name: ActionName.ToggleWhitespace,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Show whitespace',
      type: VirtualDomElements.Button,
    },
    text('Show whitespace'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorModeToggle,
      name: ActionName.ToggleDiffMode,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Switch to Inline diff',
      type: VirtualDomElements.Button,
    },
    text('Inline'),
  ])
})

test('getDiffEditorVirtualDom only renders existing gutter numbers for an empty left pane', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: '',
    contentRight: 'after-1\nafter-2\nafter-3',
    maxLineY: 3,
    totalLineCount: 3,
    totalLineCountLeft: 1,
    totalLineCountRight: 3,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result.slice(0, 11)).toEqual([
    {
      childCount: 4,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 3,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`,
      onClick: DomEventListenerFunctions.HandleClickLeftSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text(''),
    ...getHorizontalScrollBarDom('left'),
    {
      childCount: 0,
      className: `${ClassNames.Sash} ${ClassNames.SashVertical}`,
      name: 'sash',
      onPointerDown: 11,
      type: VirtualDomElements.Div,
    },
  ])
})

test('getDiffEditorVirtualDom renders pane errors without crashing', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before-content',
    contentRight: '',
    errorRightMessage: 'file not found',
    errorRightStack: 'Error: file not found\n    at read missing file',
    maxLineY: 1,
    totalLineCount: 1,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/missing.txt',
  })

  expect(result).toEqual([
    {
      childCount: 4,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 3,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentLeft}`,
      onClick: DomEventListenerFunctions.HandleClickLeftSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumber,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('before-content'),
    ...getHorizontalScrollBarDom('left'),
    {
      childCount: 0,
      className: `${ClassNames.Sash} ${ClassNames.SashVertical}`,
      name: 'sash',
      onPointerDown: 11,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight} ${ClassNames.DiffEditorError}`,
      onClick: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorErrorMessage,
      type: VirtualDomElements.Div,
    },
    text('file not found'),
    {
      childCount: 2,
      className: ClassNames.DiffEditorErrorStack,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      type: VirtualDomElements.Div,
    },
    text('Error: file not found'),
    {
      childCount: 1,
      type: VirtualDomElements.Div,
    },
    text('    at read missing file'),
    {
      childCount: 5,
      className: ClassNames.DiffEditorButtons,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    text('Open File'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSwapSides,
      name: ActionName.SwapSides,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Swap Sides',
      type: VirtualDomElements.Button,
    },
    text('Swap Sides'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorCollapseUnchangedToggle,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Collapse unchanged regions',
      type: VirtualDomElements.Button,
    },
    text('Collapse unchanged regions'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorWhitespaceToggle,
      name: ActionName.ToggleWhitespace,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Show whitespace',
      type: VirtualDomElements.Button,
    },
    text('Show whitespace'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorModeToggle,
      name: ActionName.ToggleDiffMode,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Switch to Inline diff',
      type: VirtualDomElements.Button,
    },
    text('Inline'),
  ])
})

const minusSign = '\u{2212}'

test('getDiffEditorVirtualDom renders inline mode as a single combined diff pane', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'same\nbefore\nshared',
    contentRight: 'same\nafter\nshared',
    diffMode: 'inline',
    maxLineY: 4,
    totalLineCount: 4,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result).toEqual([
    {
      childCount: 2,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.InlineDiffEditor}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 4,
      className: `${ClassNames.DiffEditorContent} ${ClassNames.InlineDiffEditorContent}`,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 4,
      className: ClassNames.DiffEditorGutter,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberRow}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('1'),
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberDeletion} ${ClassNames.DiffEditorLineNumberRow}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('2'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text(''),
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberInsertion} ${ClassNames.DiffEditorLineNumberRow}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text(''),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('2'),
    {
      childCount: 2,
      className: `${ClassNames.DiffEditorLineNumber} ${ClassNames.DiffEditorLineNumberRow}`,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('3'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorLineNumberColumn,
      type: VirtualDomElements.Div,
    },
    text('3'),
    {
      childCount: 4,
      className: ClassNames.DiffEditorIndicators,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorIndicator,
      type: VirtualDomElements.Div,
    },
    text(''),
    {
      childCount: 1,
      className: `${ClassNames.DiffEditorIndicator} ${ClassNames.DiffEditorIndicatorDeletion}`,
      type: VirtualDomElements.Div,
    },
    text(minusSign),
    {
      childCount: 1,
      className: `${ClassNames.DiffEditorIndicator} ${ClassNames.DiffEditorIndicatorInsertion}`,
      type: VirtualDomElements.Div,
    },
    text('+'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorIndicator,
      type: VirtualDomElements.Div,
    },
    text(''),
    {
      childCount: 4,
      className: ClassNames.DiffEditorRows,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('same'),
    // Paired deleted and inserted rows highlight their changed characters, like the side-by-side panes.
    {
      childCount: 4,
      className: ClassNames.EditorRowDeletion,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: `${ClassNames.DiffTokenChanged} ${ClassNames.DiffTokenRemoved}`,
      type: VirtualDomElements.Span,
    },
    text('be'),
    text('f'),
    {
      childCount: 1,
      className: `${ClassNames.DiffTokenChanged} ${ClassNames.DiffTokenRemoved}`,
      type: VirtualDomElements.Span,
    },
    text('or'),
    text('e'),
    {
      childCount: 2,
      className: ClassNames.EditorRowInsertion,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: `${ClassNames.DiffTokenChanged} ${ClassNames.DiffTokenInserted}`,
      type: VirtualDomElements.Span,
    },
    text('aft'),
    text('er'),
    {
      childCount: 1,
      className: ClassNames.EditorRow,
      type: VirtualDomElements.Div,
    },
    text('shared'),
    ...getHorizontalScrollBarDom('right'),
    {
      childCount: 5,
      className: ClassNames.DiffEditorButtons,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffEditorOpenFile,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    text('Open File'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorSwapSides,
      name: ActionName.SwapSides,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Swap Sides',
      type: VirtualDomElements.Button,
    },
    text('Swap Sides'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorCollapseUnchangedToggle,
      name: ActionName.ToggleCollapseUnchangedRegions,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Collapse unchanged regions',
      type: VirtualDomElements.Button,
    },
    text('Collapse unchanged regions'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorWhitespaceToggle,
      name: ActionName.ToggleWhitespace,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Show whitespace',
      type: VirtualDomElements.Button,
    },
    text('Show whitespace'),
    {
      childCount: 1,
      className: ClassNames.DiffEditorModeToggle,
      name: ActionName.ToggleDiffMode,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Switch to Side by side diff',
      type: VirtualDomElements.Button,
    },
    text('Side by side'),
  ])
})

test('getDiffEditorVirtualDom renders syntax highlighting in inline mode', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'name: Before',
    contentRight: 'name: After',
    diffMode: 'inline',
    maxLineY: 2,
    tokenizedLinesLeft: [['name', 'Token YamlPropertyName', ': ', 'Token Punctuation', 'Before', 'Token YamlPropertyValueString']],
    tokenizedLinesRight: [['name', 'Token YamlPropertyName', ': ', 'Token Punctuation', 'After', 'Token YamlPropertyValueString']],
    totalLineCount: 2,
    uriLeft: '/tmp/before.yml',
    uriRight: '/tmp/after.yml',
  })

  expect(result).toContainEqual({
    childCount: 1,
    className: 'Token YamlPropertyName',
    type: VirtualDomElements.Span,
  })
  expect(result).toContainEqual({
    childCount: 1,
    className: 'Token YamlPropertyValueString DiffToken--changed DiffToken--removed',
    type: VirtualDomElements.Span,
  })
  expect(result).toContainEqual({
    childCount: 1,
    className: 'Token YamlPropertyValueString DiffToken--changed DiffToken--inserted',
    type: VirtualDomElements.Span,
  })
  expect(result).toContainEqual(text('name'))
})

test('getDiffEditorVirtualDom renders a horizontal sash for vertical layout', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before-content',
    contentRight: 'after-content',
    layout: 'vertical',
    maxLineY: 1,
    totalLineCount: 1,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result[0]).toEqual({
    childCount: 4,
    className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorVertical}`,
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    onWheel: DomEventListenerFunctions.HandleWheel,
    type: VirtualDomElements.Div,
  })
  expect(result[10]).toEqual({
    childCount: 0,
    className: `${ClassNames.Sash} ${ClassNames.SashHorizontal}`,
    name: 'sash',
    onPointerDown: 11,
    type: VirtualDomElements.Div,
  })
})

test('getDiffEditorVirtualDom renders diff-worker rows with deletion and insertion styling', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'shared-line\ndeleted-line',
    contentRight: 'shared-line\nadded-line',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 0 },
      { leftIndex: 1, rightIndex: 1, type: 2 },
      { leftIndex: 1, rightIndex: 1, type: 1 },
    ],
    maxLineY: 3,
    totalLineCount: 3,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  })

  expect(result).toContainEqual({
    childCount: 1,
    className: ClassNames.EditorRowDeletion,
    type: VirtualDomElements.Div,
  })
  expect(result).toContainEqual(text('deleted-line'))
  expect(result).toContainEqual({
    childCount: 1,
    className: ClassNames.EditorRowInsertion,
    type: VirtualDomElements.Div,
  })
  expect(result).toContainEqual(text('added-line'))
})
