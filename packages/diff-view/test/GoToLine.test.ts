import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../src/parts/InlineDiffChange/InlineDiffChange.ts'
import { acceptGoToLine } from '../src/parts/AcceptGoToLine/AcceptGoToLine.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { getGoToLineMessage } from '../src/parts/GetGoToLineWidgetDom/GetGoToLineWidgetDom.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { handleGoToLineInput } from '../src/parts/HandleGoToLineInput/HandleGoToLineInput.ts'
import { hideGoToLine } from '../src/parts/HideGoToLine/HideGoToLine.ts'
import { parseGoToLinePosition } from '../src/parts/ParseGoToLinePosition/ParseGoToLinePosition.ts'
import { showGoToLine } from '../src/parts/ShowGoToLine/ShowGoToLine.ts'

const lineCount = 500
const changedRow = 2

const createInlineChanges = (): InlineDiffChange[] => {
  const inlineChanges: InlineDiffChange[] = []
  for (let index = 0; index < lineCount; index++) {
    if (index === changedRow) {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 2 }, { leftIndex: index, rightIndex: index, type: 1 })
    } else {
      inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
    }
  }
  return inlineChanges
}

const openWithValue = (value: string): DiffViewState => {
  return handleGoToLineInput(showGoToLine(createState()), value)
}

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  const linesLeft = Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`)
  const linesRight = linesLeft.map((line, index) => (index === changedRow ? 'changed' : line))
  return {
    ...createDefaultState(),
    contentLeft: linesLeft.join('\n'),
    contentRight: linesRight.join('\n'),
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    height: 400,
    inlineChanges: createInlineChanges(),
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

test('parseGoToLinePosition parses a line number', (): void => {
  expect(parseGoToLinePosition('250')).toStrictEqual({ columnIndex: undefined, rowIndex: 249 })
})

test('parseGoToLinePosition parses a line and a column', (): void => {
  expect(parseGoToLinePosition('250:5')).toStrictEqual({ columnIndex: 4, rowIndex: 249 })
  expect(parseGoToLinePosition('250,5')).toStrictEqual({ columnIndex: 4, rowIndex: 249 })
  expect(parseGoToLinePosition(' :250 ')).toStrictEqual({ columnIndex: undefined, rowIndex: 249 })
})

test('parseGoToLinePosition rejects values that are not line numbers', (): void => {
  expect(parseGoToLinePosition('')).toBeUndefined()
  expect(parseGoToLinePosition('abc')).toBeUndefined()
  expect(parseGoToLinePosition('0')).toBeUndefined()
  expect(parseGoToLinePosition('-3')).toBeUndefined()
  expect(parseGoToLinePosition('3:0')).toBeUndefined()
  expect(parseGoToLinePosition('1.5')).toBeUndefined()
})

test('showGoToLine shows an empty widget and focuses its input', (): void => {
  const result = showGoToLine(createState({ focusVersion: 3, goToLineValue: 'old' }))
  expect(result).toMatchObject({
    focus: DiffEditorWhenExpression.FocusDiffGoToLineInput,
    focusVersion: 4,
    goToLineValue: '',
    goToLineVisible: true,
  })
})

test('showGoToLine does nothing when the modified side is not text', (): void => {
  const state = createState({ renderModeRight: 'image' })
  expect(showGoToLine(state)).toBe(state)
})

test('hideGoToLine hides the widget and focuses the editor text', (): void => {
  const state = showGoToLine(createState())
  const { focusVersion } = state
  const result = hideGoToLine(state)
  expect(result).toMatchObject({
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    focusVersion: focusVersion + 1,
    goToLineValue: '',
    goToLineVisible: false,
  })
})

test('acceptGoToLine moves the cursor to the line and reveals it in the center', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState()), '250')
  const result = acceptGoToLine(state)
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 0, cursorRowIndex: 249 })
  expect(result.goToLineVisible).toBe(false)
  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorText)
  expect(result.minLineY).toBeLessThanOrEqual(249)
  expect(result.maxLineY).toBeGreaterThan(249)
  // (400 - 20) / 2 = 190px, 9.5 rows, are above the line.
  expect(result.minLineY).toBe(239)
  expect(result.visibleLinesRight.some((line) => line.lineNumber === 250)).toBe(true)
})

test('acceptGoToLine starts typing at the new cursor position', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState({ inputValue: 'abc' })), '250')
  const result = acceptGoToLine(state)
  expect(result.inputValue).toBe('')
})

test('acceptGoToLine moves the cursor to the column', (): void => {
  const result = acceptGoToLine(openWithValue('250:4'))
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 3, cursorRowIndex: 249 })
})

test('acceptGoToLine clamps a line or column past the end', (): void => {
  const result = acceptGoToLine(openWithValue('9999:99'))
  expect(result.rightEditor).toStrictEqual({ cursorColumnIndex: 'line 500'.length, cursorRowIndex: 499 })
})

test('acceptGoToLine keeps the widget open for an invalid value', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState()), 'abc')
  expect(acceptGoToLine(state)).toBe(state)
})

test('acceptGoToLine shows collapsed unchanged regions that contain the line', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState({ hideUnchangedRegions: true })), '250')
  const result = acceptGoToLine(state)
  expect(result.hideUnchangedRegions).toBe(false)
  expect(result.rightEditor.cursorRowIndex).toBe(249)
  expect(result.visibleLinesRight.some((line) => line.lineNumber === 250)).toBe(true)
})

test('acceptGoToLine reveals the line in inline mode', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState({ diffMode: 'inline', totalLineCount: lineCount + 1 })), '250')
  const result = acceptGoToLine(state)
  expect(result.rightEditor.cursorRowIndex).toBe(249)
  // The changed line adds a row in inline mode, so line 250 is display row 250.
  expect(result.minLineY).toBe(240)
})

test('getGoToLineMessage describes the range, then the target', (): void => {
  const state = showGoToLine(createState({ rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 4 } }))
  expect(getGoToLineMessage(state)).toBe('Current Line: 5, Character: 3. Type a line number between 1 and 500 to navigate to.')
  expect(getGoToLineMessage(handleGoToLineInput(state, '250'))).toBe('Go to line 250.')
  expect(getGoToLineMessage(handleGoToLineInput(state, '250:4'))).toBe('Go to line 250 and character 4.')
})

test('handleBeforeInput types into the go to line input without editing the file', (): void => {
  const state = showGoToLine(createState())
  const { contentRight } = state
  const typed = handleBeforeInput(handleBeforeInput(state, 'insertText', '2'), 'insertText', '5')
  expect(typed.goToLineValue).toBe('25')
  expect(typed.contentRight).toBe(contentRight)
  expect(handleBeforeInput(typed, 'deleteContentBackward', null).goToLineValue).toBe('2')
})

test('getDiffEditorVirtualDom renders the go to line widget as the last child of the root', (): void => {
  const state = handleGoToLineInput(showGoToLine(createState({ maxLineY: 3 })), '25')
  const hidden = getDiffEditorVirtualDom({ ...state, goToLineVisible: false })
  const dom = getDiffEditorVirtualDom(state)
  expect(dom[0].childCount).toBe(hidden[0].childCount + 1)
  expect(dom.slice(-4)).toStrictEqual([
    expect.objectContaining({ childCount: 2, className: ClassNames.DiffGoToLineWidget }),
    expect.objectContaining({ className: ClassNames.DiffGoToLineInput, type: VirtualDomElements.Input, value: '25' }),
    expect.objectContaining({ childCount: 1, className: ClassNames.DiffGoToLineMessage }),
    expect.objectContaining({ text: 'Go to line 25.' }),
  ])
})

test('getDiffEditorVirtualDom renders the go to line widget in inline mode', (): void => {
  const state = showGoToLine(createState({ diffMode: 'inline', maxLineY: 3 }))
  const dom = getDiffEditorVirtualDom(state)
  expect(dom[0].className).toContain(ClassNames.InlineDiffEditor)
  expect(dom.at(-3)).toStrictEqual(expect.objectContaining({ className: ClassNames.DiffGoToLineInput }))
})
