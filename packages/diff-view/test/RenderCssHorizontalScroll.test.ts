import { expect, test } from '@jest/globals'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

const getCss = (overrides: Parameters<typeof createHorizontalScrollState>[0] = {}): string => {
  const state = createHorizontalScrollState(overrides)
  return renderCss(state, state)[2] as string
}

test('renderCss shifts the rows of each pane by its own offset', (): void => {
  const css = getCss({ deltaXLeft: 40, deltaXRight: 120 })

  expect(css).toContain('.DiffEditorContentLeft .EditorRow {\n  text-indent: -40px;\n}')
  expect(css).toContain('.DiffEditorContentRight .EditorRow,\n.InlineDiffEditorContent .EditorRow {\n  text-indent: -120px;\n}')
})

test('renderCss clamps the applied offset to the scroll range', (): void => {
  const css = getCss({ deltaXLeft: 99_999 })

  expect(css).toContain('.DiffEditorContentLeft .EditorRow {\n  text-indent: -761px;\n}')
})

test('renderCss positions the horizontal scroll bar between the gutter and the vertical scroll bar', (): void => {
  const css = getCss({ scrollBarActive: true })

  expect(css).toContain('.DiffEditorContentLeft > .DiffEditorHorizontalScrollBar {\n  display: block;\n  left: 37px;\n  right: 0px;\n}')
  expect(css).toContain(
    '.DiffEditorContentRight > .DiffEditorHorizontalScrollBar,\n.InlineDiffEditorContent > .DiffEditorHorizontalScrollBar {\n  display: block;\n  left: 37px;\n  right: 46px;\n}',
  )
})

test('renderCss hides the horizontal scroll bar when the pane does not overflow', (): void => {
  const css = getCss({ contentLeft: 'short' })

  expect(css).toContain('.DiffEditorContentLeft > .DiffEditorHorizontalScrollBar {\n  display: none;\n}')
})

test('renderCss moves the cursor with the horizontal offset', (): void => {
  const css = getCss({ deltaXRight: 100, rightEditor: { cursorColumnIndex: 20, cursorRowIndex: 1 } })

  // Gutter 37px + padding 12px + 20 columns * 10px - 100px offset.
  expect(css).toContain('--CursorLeft: 149px;')
  expect(css).toContain(
    '.DiffEditor .DiffEditorContentRight .EditorCursorRight,\n.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight {\n  display: block;\n}',
  )
})

test('renderCss hides the cursor when it is scrolled out of view', (): void => {
  const css = getCss({ deltaXRight: 500, rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 1 } })

  expect(css).toContain(
    '.DiffEditor .DiffEditorContentRight .EditorCursorRight,\n.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight {\n  display: none;\n}',
  )
})
