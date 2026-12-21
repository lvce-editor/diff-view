import { expect, test } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

test('renderCss uses cached scroll bar background image from state', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    id: 1,
    scrollBarBackgroundImage: 'linear-gradient(to bottom, transparent 10%, red 10%, red 20%, transparent 20%)',
  }

  const result = renderCss(oldState, newState)

  expect(result[0]).toBe(ViewletCommand.SetCss)
  expect(result[1]).toBe(1)
  expect(result[2]).toContain('--ScrollBarBackgroundImage: linear-gradient(to bottom, transparent 10%, red 10%, red 20%, transparent 20%);')
})

test('renderCss renders left and right widths as css variables', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 20,
    finalDeltaY: 140,
    height: 100,
    id: 1,
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 2 },
      { leftIndex: 1, rightIndex: 1, type: 2 },
      { leftIndex: 2, rightIndex: 2, type: 0 },
      { leftIndex: 3, rightIndex: 3, type: 1 },
      { leftIndex: 4, rightIndex: 4, type: 1 },
    ],
    itemHeight: 20,
    leftWidth: 120,
    maxLineY: 6,
    minLineY: 1,
    rightWidth: 176,
    scrollBarHeight: 40,
    totalLineCount: 10,
  }

  const result = renderCss(oldState, newState)

  expect(result[0]).toBe(ViewletCommand.SetCss)
  expect(result[1]).toBe(1)
  expect(result[2]).toContain('--LeftWidth: 120px;')
  expect(result[2]).toContain('--RightWidth: 176px;')
  expect(result[2]).not.toContain('--DiffEditorSashLeft')
  expect(result[2]).not.toContain('left: var(--DiffEditorSashLeft);')
  expect(result[2]).toContain('--ScrollBarHeight: 40px;')
  expect(result[2]).toContain('--ScrollBarWidth: 44px;')
  expect(result[2]).toContain('.DiffEditorHorizontal {')
  expect(result[2]).toContain('.DiffEditorVertical {')
  expect(result[2]).toContain('.DiffEditorWithSearch.DiffEditorHorizontal,\n.DiffEditorWithSearch.DiffEditorVertical {\n  flex-direction: column;\n}')
  expect(result[2]).toContain('.DiffEditorContent {')
  expect(result[2]).toContain('.DiffEditorContentLeft {')
  expect(result[2]).toContain('.DiffEditorContentRight {')
  expect(result[2]).toContain(
    '.DiffEditorContentLeft,\n.DiffEditorContentRight {\n  align-items: stretch;\n  display: flex;\n  flex: none !important;\n  min-height: 0;\n  min-width: 0;\n  overflow: hidden;\n  position: relative;\n}',
  )
  expect(result[2]).not.toContain('.DiffEditorContent {\n  flex: unset !important')
  expect(result[2]).toContain('user-select: text;')
  expect(result[2]).toContain(
    '.DiffEditorRows {\n  background: var(--DiffBackground);\n  contain: layout paint style;\n  cursor: text;\n  flex: 1 1 auto;\n  font-family: var(--DiffFontFamily, monospace);\n  font-size: var(--DiffFontSize, 12px);\n  height: 100%;\n  letter-spacing: var(--DiffLetterSpacing, 0px);\n  min-width: 0;\n  overflow: hidden;\n}',
  )
  expect(result[2]).toContain('.DiffEditorInputWrapper {\n  contain: strict;\n  height: 0;\n  position: absolute;\n  width: 0;\n  z-index: 1;\n}')
  expect(result[2]).toContain(
    '.DiffEditorInput,\n.DiffEditorOriginalInput {\n  background: transparent;\n  border: 0;\n  color: transparent;\n  cursor: text;\n  height: 0;\n  outline: none;\n  padding: 0;\n  position: absolute;\n  width: 0;\n}',
  )
  expect(result[2]).toContain('.DiffEditorLineNumberEmpty {')
  expect(result[2]).toContain('.DiffEditor .Deletion {')
  expect(result[2]).toContain('.DiffEditor .Insertion {')
  expect(result[2]).toContain('.DiffEditorErrorCodeFrame,')
  expect(result[2]).toContain('.DiffEditorErrorStack {')
  expect(result[2]).toContain('.DiffEditorErrorStackLink {')
  expect(result[2]).toContain('border-left: 3px solid rgba(248, 81, 73, 0.6);')
  expect(result[2]).toContain('overflow: auto;')
  expect(result[2]).toContain('text-underline-offset: 2px;')
  expect(result[2]).toContain('.DiffScrollBarThumb {')
  expect(result[2]).toContain('width: var(--ScrollBarWidth);')
  expect(result[2]).toContain('.DiffScrollBar {\n  background: var(--ScrollBarBackgroundImage);\n')
  expect(result[2]).toContain('.DiffScrollBarThumb {\n  background: rgba(128, 128, 128, 0.22);\n  border: 1px solid rgba(200, 200, 200, 0.55);\n')
  expect(result[2]).toContain('box-sizing: border-box;')
})

test('renderCss uses the default separator width for sash sizing', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    id: 1,
  }

  const result = renderCss(oldState, newState)

  expect(result[2]).toContain('.SashVertical {\n  cursor: col-resize;\n  width: 1px;\n}')
  expect(result[2]).toContain('.SashHorizontal {\n  cursor: row-resize;\n  height: 1px;\n}')
  expect(result[2]).toContain(".SashVertical::before {\n  content: '';\n  inset: 0 -3px;")
  expect(result[2]).toContain(".SashHorizontal::before {\n  content: '';\n  inset: -3px 0;")
  expect(result[2]).toContain(
    '.DiffEditor .Sash {\n  contain: none;\n  position: relative;\n  background: var(--SashBackground, var(--DiffSeparatorColor));\n}',
  )
  expect(result[2]).toContain('.DiffEditor .Sash:hover {\n  background: var(--SashHoverBackground, var(--SashHoverBorder, #3d5252));\n}')
  expect(result[2]).not.toContain('gray')
  expect(result[2]).not.toContain('--DiffSeparatorWidth')
})

test('renderCss renders height utility classes for empty line numbers', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    id: 1,
    itemHeight: 20,
    visibleLinesLeft: [
      {
        lineNumber: -1,
        tokens: [],
        type: VisibleLineType.Normal,
      },
      {
        lineNumber: -1,
        tokens: [],
        type: VisibleLineType.Normal,
      },
      {
        lineNumber: -1,
        tokens: [],
        type: VisibleLineType.Normal,
      },
    ],
    visibleLinesRight: [],
  }

  const result = renderCss(oldState, newState)

  expect(result[0]).toBe(ViewletCommand.SetCss)
  expect(result[1]).toBe(1)
  expect(result[2]).toContain('.Height-60 {')
  expect(result[2]).toContain('  height: 60px;')
})

test('renderCss renders stacked pane heights for vertical layout', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 0,
    finalDeltaY: 0,
    height: 100,
    id: 1,
    itemHeight: 20,
    layout: 'vertical' as const,
    leftWidth: 120,
    maxLineY: 0,
    minLineY: 0,
    rightWidth: 176,
    scrollBarHeight: 0,
    totalLineCount: 1,
  }

  const result = renderCss(oldState, newState)

  expect(result[0]).toBe(ViewletCommand.SetCss)
  expect(result[1]).toBe(1)
  expect(result[2]).toContain('.DiffEditorVertical {')
  expect(result[2]).toContain('height: var(--LeftWidth);')
  expect(result[2]).toContain('height: var(--RightWidth);')
  expect(result[2]).toContain('.SashHorizontal {')
})

test('renderCss includes inline diff styling hooks', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    diffMode: 'inline' as const,
    id: 1,
  }

  const result = renderCss(oldState, newState)

  expect(result[2]).toContain('.InlineDiffEditor {')
  expect(result[2]).toContain('.InlineDiffEditorContent {')
  expect(result[2]).toContain('flex-direction: row;')
  expect(result[2]).toContain('.Insertion {')
  expect(result[2]).toContain('.Deletion {')
})

test('renderCss positions search scroll bar markers', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    contentRight: 'alpha\nbeta\nbeta\nalpha',
    renderModeLeft: 'image' as const,
    searchQuery: 'alpha',
    searchVisible: true,
    totalLineCount: 4,
    totalLineCountRight: 4,
  }
  const css = renderCss(oldState, newState)[2]
  expect(css).toContain('.DiffScrollBarSearchMarker-0 {\n  top: 0%;\n}')
  expect(css).toContain('.DiffScrollBarSearchMarker-750 {\n  top: 75%;\n}')
  expect(css).toContain('.DiffEditor .DiffSearchMatchCurrent {')
})

test('renderCss maps diff colors to VS Code named theme colors with dark fallbacks', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    id: 1,
  }

  const result = renderCss(oldState, newState)
  const css = result[2]

  expect(css).toContain('--DiffInsertionBackground: var(--DiffEditorInsertedLineBackground, rgba(46, 160, 67, 0.22));')
  expect(css).toContain('--DiffDeletionBackground: var(--DiffEditorRemovedLineBackground, rgba(248, 81, 73, 0.2));')
  expect(css).toContain('--DiffInsertedTextBackground: var(--DiffEditorInsertedTextBackground, rgba(46, 160, 67, 0.45));')
  expect(css).toContain('--DiffRemovedTextBackground: var(--DiffEditorRemovedTextBackground, rgba(248, 81, 73, 0.4));')
  expect(css).toContain('--DiffDiagonalFill: var(--DiffEditorDiagonalFill, color-mix(in srgb, currentColor 6%, transparent));')
  expect(css).toContain('--DiffGutterInsertedLineBackground: var(--DiffEditorGutterInsertedLineBackground, var(--DiffInsertionBackground));')
  expect(css).toContain('--DiffGutterRemovedLineBackground: var(--DiffEditorGutterRemovedLineBackground, var(--DiffDeletionBackground));')
  expect(css).toContain('--DiffInsertionForeground: var(--DiffEditorInsertedLineForeground, currentColor);')
  expect(css).toContain('--DiffDeletionForeground: var(--DiffEditorRemovedLineForeground, currentColor);')
  expect(css).toContain('var(--DiffDiagonalFill) 5px, var(--DiffDiagonalFill) 6px')
  // Changed rows keep a neutral gutter: no tint and no colored border, only the dimmer line-number color.
  expect(css).toContain(
    '.DiffEditor .DiffEditorLineNumberDeletion,\n.DiffEditor .DiffEditorLineNumberInsertion {\n  background: transparent;\n  color: var(--DiffLineNumberForeground);\n}',
  )
  expect(css).toContain('--DiffLineNumberForeground: var(--DiffEditorLineNumberForeground, rgb(133, 136, 137));')
  expect(css).toContain('.DiffEditorLineNumber:not(.DiffEditorLineNumberRow) {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 16px;\n}')
  expect(css).toContain('.DiffEditorLineNumberIndicator {\n  color: var(--DiffIndicatorForeground);\n  font-size: 11px;\n  grid-column: 2;')
  expect(css).toContain('.DiffEditorIndicators {')
  expect(css).toContain('  width: 16px;\n}')
  expect(css).not.toContain('border-left: 2px solid transparent')
  // The sash is hidden at rest and shown on hover; its theme background is unchanged.
  expect(css).toContain('.DiffEditor .Sash {\n  opacity: 0;\n}')
  expect(css).toContain('.DiffEditor .Sash:hover {\n  opacity: 1;\n}')
  expect(css).not.toContain('#b7f7c0')
  expect(css).not.toContain('#ffb3ad')
  expect(css).not.toContain('rgba(255, 255, 255, 0.06) 5px')
})

test('renderCss maps overview ruler markers to theme colors with built-in fallbacks', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    id: 1,
  }

  const result = renderCss(oldState, newState)

  expect(result[2]).toContain('--DiffOverviewInsertedForeground: var(--DiffEditorOverviewInsertedForeground, rgba(46, 160, 67, 0.72));')
  expect(result[2]).toContain('--DiffOverviewRemovedForeground: var(--DiffEditorOverviewRemovedForeground, rgba(248, 81, 73, 0.72));')
})
