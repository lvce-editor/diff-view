import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { handleBeforeInput } from '../src/parts/HandleBeforeInput/HandleBeforeInput.ts'
import { handleClickAt } from '../src/parts/HandleClickAt/HandleClickAt.ts'
import { moveCursorDown, moveCursorUp } from '../src/parts/MoveCursor/MoveCursor.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'

// Inline rows: 'keep' (unchanged), 'old' (deleted), 'new' (inserted), 'end' (unchanged).
const createInlineState = (overrides: Partial<DiffViewState> = {}): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'keep\nold\nend',
    contentRight: 'keep\nnew\nend',
    diffMode: 'inline',
    gutterWidthVariable: 18,
    maxLineY: 4,
    totalLineCount: 4,
    totalLineCountLeft: 3,
    totalLineCountRight: 3,
    width: 800,
    x: 10,
    y: 0,
    ...overrides,
  }
}

// Two line number columns (2 * 18 + 9 + 28), the indicator column (16) and the inline row padding (8).
const textLeft = 2 * 18 + 9 + 28 + 16 + 8
const charWidth = 9
const itemHeight = 20

const getRowY = (row: number): number => {
  return row * itemHeight + itemHeight / 2
}

test('a click on an unchanged inline row places the cursor on that modified line', (): void => {
  const state = createInlineState()

  const result = handleClickAt(state, 10 + textLeft + 2 * charWidth, getRowY(0), '')

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorText)
  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 2, cursorRowIndex: 0 })
})

test('a click on an inserted inline row places the cursor on the modified line', (): void => {
  const state = createInlineState()

  const result = handleClickAt(state, 10 + textLeft + 100_000, getRowY(2), '')

  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 3, cursorRowIndex: 1 })
})

test('a click on a deleted inline row places the cursor on the next modified line', (): void => {
  const state = createInlineState()

  const result = handleClickAt(state, 10 + textLeft + charWidth, getRowY(1), '')

  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 1, cursorRowIndex: 1 })
})

test('a click below the inline rows places the cursor on the last modified line', (): void => {
  const state = createInlineState()

  const result = handleClickAt(state, 10 + textLeft, getRowY(3), '')

  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 0, cursorRowIndex: 2 })
})

test('arrow keys in inline mode skip the deleted rows', (): void => {
  const state = createInlineState({ rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 0 } })

  const down = moveCursorDown(state)

  expect(down.rightEditor).toMatchObject({ cursorColumnIndex: 0, cursorRowIndex: 1 })
  expect(moveCursorUp(down).rightEditor).toMatchObject({ cursorColumnIndex: 0, cursorRowIndex: 0 })
})

test('typing in inline mode edits the modified side only', (): void => {
  const state = createInlineState({ rightEditor: { cursorColumnIndex: 3, cursorRowIndex: 1 } })

  const result = handleBeforeInput(state, 'insertText', 'X')

  expect(result.contentRight).toBe('keep\nnewX\nend')
  expect(result.contentLeft).toBe('keep\nold\nend')
  expect(result.rightEditor).toMatchObject({ cursorColumnIndex: 4, cursorRowIndex: 1 })
})

test('renderCss draws the inline cursor on the display row of the modified line', (): void => {
  const oldState = createInlineState()
  const newState = createInlineState({ rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 1 } })

  const css = renderCss(oldState, newState)[2]

  // Modified line 2 ('new') is shown below the deleted row, in the third inline row.
  expect(css).toContain(`--CursorLeft: ${textLeft + 2 * charWidth}px;`)
  expect(css).toContain(`--CursorTop: ${2 * itemHeight}px;`)
  expect(css).toContain('.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight {\n  display: block;\n}')
})
