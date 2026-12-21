import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual as isCssEqual } from '../src/parts/DiffCss/DiffCss.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { isEqual as isItemsEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { getReadOnlyMessagePosition, isReadOnlyMessageVisible } from '../src/parts/GetReadOnlyMessagePosition/GetReadOnlyMessagePosition.ts'
import { handleClickLeftSide } from '../src/parts/HandleClickLeftSide/HandleClickLeftSide.ts'
import { handleOriginalBeforeInput, handleOriginalBlur, handleOriginalInput } from '../src/parts/ReadOnlyMessage/ReadOnlyMessage.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { renderEventListeners } from '../src/parts/RenderEventListeners/RenderEventListeners.ts'
import { renderFocus } from '../src/parts/RenderFocus/RenderFocus.ts'

const createState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'zero\none\ntwo',
    contentRight: 'zero\nONE\ntwo',
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    leftEditor: { cursorColumnIndex: 2, cursorRowIndex: 1 },
    leftWidth: 300,
    maxLineY: 3,
    rightWidth: 300,
    totalLineCount: 3,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
    width: 600,
    ...overrides,
  }
}

const getClassNames = (state: DiffViewState): readonly string[] => {
  return getDiffEditorVirtualDom(state).map((node) => node.className ?? '')
}

test('typing in the original side shows the read-only message at its cursor and keeps the text', (): void => {
  const state = createState()
  const { contentLeft, contentRight } = state

  const result = handleOriginalBeforeInput(state, 'insertText')

  expect(result.readOnlyMessage).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  expect(result.contentLeft).toBe(contentLeft)
  expect(result.contentRight).toBe(contentRight)
  expect(isReadOnlyMessageVisible(result)).toBe(true)
})

test('deleting, pasting, cutting and line breaks in the original side show the read-only message', (): void => {
  for (const inputType of ['deleteContentBackward', 'deleteContentForward', 'insertFromPaste', 'deleteByCut', 'insertLineBreak']) {
    expect(handleOriginalBeforeInput(createState(), inputType).readOnlyMessage).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
  }
})

test('input that could not be prevented also shows the read-only message', (): void => {
  expect(handleOriginalInput(createState(), 'insertCompositionText').readOnlyMessage).toStrictEqual({ cursorColumnIndex: 2, cursorRowIndex: 1 })
})

test('native undo and redo in the original side show no read-only message', (): void => {
  const state = createState()

  expect(handleOriginalBeforeInput(state, 'historyUndo')).toBe(state)
  expect(handleOriginalBeforeInput(state, 'historyRedo')).toBe(state)
  expect(handleOriginalInput(state, undefined)).toBe(state)
})

test('the read-only message is only shown while the original side is focused as text in side-by-side mode', (): void => {
  for (const overrides of [
    { focus: DiffEditorWhenExpression.FocusDiffEditorText },
    { diffMode: 'inline' as const },
    { renderModeLeft: 'image' as const },
    { errorLeftMessage: 'File not found' },
  ]) {
    const state = createState(overrides)
    expect(handleOriginalBeforeInput(state, 'insertText')).toBe(state)
    expect(isReadOnlyMessageVisible({ ...state, readOnlyMessage: { cursorColumnIndex: 2, cursorRowIndex: 1 } })).toBe(false)
  }
})

test('the read-only message closes when the cursor of the original side moves', (): void => {
  const state = handleOriginalBeforeInput(createState(), 'insertText')

  expect(isReadOnlyMessageVisible({ ...state, leftEditor: { cursorColumnIndex: 3, cursorRowIndex: 1 } })).toBe(false)
})

test('a click in the original side closes the read-only message, even at the same position', (): void => {
  const state = handleOriginalBeforeInput(createState(), 'insertText')

  expect(handleClickLeftSide(state).readOnlyMessage).toBeUndefined()
})

test('the read-only message closes when the original side loses focus', (): void => {
  const state = handleOriginalBeforeInput(createState(), 'insertText')

  expect(handleOriginalBlur(state).readOnlyMessage).toBeUndefined()
  const hidden = createState()
  expect(handleOriginalBlur(hidden)).toBe(hidden)
})

test('the read-only message is hidden while its row is scrolled out of view', (): void => {
  const state = handleOriginalBeforeInput(createState(), 'insertText')

  expect(isReadOnlyMessageVisible({ ...state, minLineY: 2 })).toBe(false)
})

test('the read-only message is rendered in the original pane after its hidden text area', (): void => {
  const state = createState()
  const shown = handleOriginalBeforeInput(state, 'insertText')

  expect(getClassNames(state)).not.toContain(ClassNames.DiffEditorReadOnlyMessage)
  const classNames = getClassNames(shown)
  const dom = getDiffEditorVirtualDom(shown)
  const input = classNames.indexOf(ClassNames.DiffEditorOriginalInput)
  const message = classNames.indexOf(ClassNames.DiffEditorReadOnlyMessage)
  const rightContent = classNames.indexOf(`${ClassNames.DiffEditorContent} ${ClassNames.DiffEditorContentRight}`)
  expect(input).toBeGreaterThan(-1)
  expect(message).toBeGreaterThan(input)
  expect(message).toBeLessThan(rightContent)
  expect(dom[message].role).toBe('alert')
  expect(dom[message + 1].text).toBe('Cannot edit in read-only editor')
  expect(isItemsEqual(state, shown)).toBe(false)
  expect(isCssEqual(state, shown)).toBe(false)
})

test('the read-only message is positioned above the cursor line, or below it on the first visible line', (): void => {
  const state = handleOriginalBeforeInput(createState(), 'insertText')
  const firstLine = handleOriginalBeforeInput(createState({ leftEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } }), 'insertText')

  const position = getReadOnlyMessagePosition(state, [])
  const firstLinePosition = getReadOnlyMessagePosition(firstLine, [])

  expect(position?.top).toBe(0)
  expect(firstLinePosition?.top).toBe(20)
  // Two characters (9px each) further right than the start of the line.
  expect((position?.left ?? 0) - (firstLinePosition?.left ?? 0)).toBe(18)
  expect(renderCss(createState(), state)[2]).toContain(`left: ${position?.left}px;`)
  expect(getReadOnlyMessagePosition(createState(), [])).toBeUndefined()
})

test('the original side is focused through its hidden text area, whose edits are prevented', (): void => {
  const listeners = renderEventListeners()
  const beforeInput = listeners.find((listener) => listener.params[0] === 'handleOriginalBeforeInput')

  expect(renderFocus(createDefaultState(), createState())).toStrictEqual([
    expect.anything(),
    expect.anything(),
    `.${ClassNames.DiffEditorOriginalInput}`,
  ])
  expect(beforeInput?.preventDefault).toBe(true)
  expect(listeners.find((listener) => listener.params[0] === 'handleOriginalInput')).toBeDefined()
  expect(listeners.find((listener) => listener.params[0] === 'handleOriginalBlur')).toBeDefined()
})
