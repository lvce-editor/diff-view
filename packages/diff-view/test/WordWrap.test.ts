import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import { RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { VisibleLine } from '../src/parts/VisibleLine/VisibleLine.ts'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import { isEqual as isCssEqual } from '../src/parts/DiffCss/DiffCss.ts'
import { isEqual as isItemsEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { getGutterDom } from '../src/parts/GetContentDomWithLineNumbers/GetGutterDom/GetGutterDom.ts'
import { getCursorPositionFromCoordinates } from '../src/parts/GetCursorPositionFromCoordinates/GetCursorPositionFromCoordinates.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { getHorizontalScrollMetrics } from '../src/parts/GetHorizontalScrollMetrics/GetHorizontalScrollMetrics.ts'
import { HunkMarginWidth } from '../src/parts/GetHunkMarginWidth/GetHunkMarginWidth.ts'
import { getLineDom } from '../src/parts/GetVisibleLinesDom/GetLineDom/GetLineDom.ts'
import { handleSettingsChanged } from '../src/parts/HandleSettingsChanged/HandleSettingsChanged.ts'
import { renderCss } from '../src/parts/RenderCss/RenderCss.ts'
import { setWordWrap } from '../src/parts/SetWordWrap/SetWordWrap.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'
import { createHorizontalScrollState } from './HorizontalScrollTestState/HorizontalScrollTestState.ts'

// getMany answers each key through the Preferences.get handler, so the batched typography and limits reads resolve as before.
const withPreferencesGetMany = <T extends Readonly<Record<string, unknown>>>(
  commands: T,
): T & { readonly 'Preferences.getMany': (keys: readonly string[]) => Promise<unknown[]> } => {
  const get = commands['Preferences.get'] as ((key: string) => unknown) | undefined
  return {
    ...commands,
    async 'Preferences.getMany'(keys: readonly string[]): Promise<unknown[]> {
      return Promise.all(keys.map(async (key) => get?.(key)))
    },
  }
}

const line = (lineNumber: number, text: string): VisibleLine => ({
  lineNumber,
  tokens: text ? [{ text, type: '' }] : [],
  type: VisibleLineType.Normal,
})

// Each pane wraps after 19 characters (see GetWrappedRowLineCounts.test.ts), so the 100 character row is 6 lines tall.
const createWrappedState = (): ReturnType<typeof createHorizontalScrollState> =>
  createHorizontalScrollState({
    maxLineY: 2,
    minLineY: 0,
    visibleLinesLeft: [line(1, 'short'), line(2, 'a'.repeat(100))],
    visibleLinesRight: [line(1, 'short'), line(2, 'b'.repeat(100))],
    wordWrap: true,
    y: 0,
  })

const getClassNames = (dom: readonly VirtualDomNode[]): readonly string[] => dom.map((node) => node.className ?? '')

test('DiffView.setWordWrap is a registered command', (): void => {
  expect(commandMap['DiffView.setWordWrap']).toBeDefined()
})

test('setWordWrap returns the same state when nothing changes', (): void => {
  const state = createHorizontalScrollState({ wordWrap: true })

  expect(setWordWrap(state, true)).toBe(state)
})

test('setWordWrap extends the scroll range for wrapped rows and restores it when turned off', (): void => {
  const content = [...Array.from({ length: 9 }, (_, index) => `line ${index}`), 'a'.repeat(40)].join('\n')
  const state = createHorizontalScrollState({
    contentLeft: content,
    contentRight: content,
    height: 100,
    inlineChanges: [],
    itemHeight: 20,
    totalLineCount: 10,
    totalLineCountLeft: 10,
    totalLineCountRight: 10,
  })

  const wrapped = setWordWrap(state, true)
  const unwrapped = setWordWrap(wrapped, false)

  expect(wrapped.wordWrap).toBe(true)
  expect(wrapped.finalDeltaY).toBe(12 * 20 - 100)
  expect(unwrapped.wordWrap).toBe(false)
  expect(unwrapped.finalDeltaY).toBe(10 * 20 - 100)
})

test('word wrap disables horizontal scrolling', (): void => {
  const state = createHorizontalScrollState({ deltaXRight: 100, wordWrap: true })

  expect(getHorizontalScrollMetrics(state, 'right')).toMatchObject({ deltaX: 0, maxDeltaX: 0 })
  expect(getHorizontalScrollMetrics({ ...state, wordWrap: false }, 'right').maxDeltaX).toBeGreaterThan(0)
})

test('getLineDom marks a wrapped row with its visual line count', (): void => {
  const [rowNode] = getLineDom(line(1, 'text'), undefined, [], 3)

  expect(rowNode.className).toBe('EditorRow DiffEditorRowLines-3')
  expect(getLineDom(line(1, 'text'))[0].className).toBe('EditorRow')
})

test('getGutterDom gives wrapped line numbers and empty blocks the height of their rows', (): void => {
  const dom = getGutterDom([line(1, 'a'), line(-1, ''), line(-1, ''), line(2, 'b')], 20, true, [3, 2, 1, 1])

  expect(getClassNames(dom)).toStrictEqual([
    'DiffEditorGutter',
    'DiffEditorLineNumber DiffEditorRowLines-3',
    '',
    'DiffEditorLineNumberEmpty Height-60',
    'DiffEditorLineNumber',
    '',
  ])
})

test('getDiffEditorVirtualDom renders wrapped side-by-side rows with the wrap class on the root', (): void => {
  const classNames = getClassNames(getDiffEditorVirtualDom(createWrappedState()))

  expect(classNames[0]).toContain('DiffEditorWordWrap')
  expect(classNames.filter((className) => className.includes('DiffEditorRowLines-7'))).toHaveLength(4)
})

test('getDiffEditorVirtualDom renders unwrapped rows without the wrap classes', (): void => {
  const classNames = getClassNames(getDiffEditorVirtualDom({ ...createWrappedState(), wordWrap: false }))

  expect(classNames[0]).not.toContain('DiffEditorWordWrap')
  expect(classNames.some((className) => className.includes('DiffEditorRowLines'))).toBe(false)
})

test('getDiffEditorVirtualDom renders wrapped inline rows, line numbers and indicators', (): void => {
  const state = createHorizontalScrollState({
    contentLeft: 'same',
    contentRight: `same\n${'b'.repeat(100)}`,
    diffMode: 'inline',
    maxLineY: 2,
    minLineY: 0,
    wordWrap: true,
  })
  const classNames = getClassNames(getDiffEditorVirtualDom(state))

  expect(classNames[0]).toContain('InlineDiffEditor')
  expect(classNames[0]).toContain('DiffEditorWordWrap')
  // Line number row, indicator and content row of the inserted line.
  expect(classNames.filter((className) => className.includes('DiffEditorRowLines-3'))).toHaveLength(3)
})

test('renderCss sizes wrapped rows and places the cursor on its visual line', (): void => {
  const oldState = createWrappedState()
  const newState = { ...oldState, rightEditor: { cursorColumnIndex: 25, cursorRowIndex: 1 } }

  const css = renderCss(oldState, newState)[2]

  expect(css).toContain('.DiffEditor .DiffEditorRowLines-7 {\n  height: calc(var(--ItemHeight) * 7);\n}')
  expect(css).toContain('.DiffEditorWordWrap .EditorRow:not(.DiffEditorHiddenLines) {')
  expect(css).toContain('white-space: break-spaces;')
  // Row 0 is 1 line tall; column 25 is column 9 of the second visual line of row 1, which starts at column 16.
  expect(css).toContain('--CursorTop: 40px;')
  expect(css).toContain('--CursorLeft: 139px;')
})

test('getCursorPositionFromCoordinates maps a click on a wrapped visual line to its column', (): void => {
  const state = {
    ...createWrappedState(),
    contentRight: `short\n${'b'.repeat(100)}`,
    totalLineCountRight: 2,
  }
  // Third visual line from the top: the second visual line of row 1, which starts at column 16. The right pane starts after the sash and the hunk margin.
  const result = getCursorPositionFromCoordinates(state, 300 + 1 + HunkMarginWidth + 37 + 12 + 3 * 10 + 2, 2 * 20 + 5)

  expect(result).toStrictEqual({ cursorColumnIndex: 19, cursorRowIndex: 1 })
})

test('render diffing notices word wrap and wrapped width changes', (): void => {
  const state = createWrappedState()

  expect(isItemsEqual(state, { ...state, wordWrap: false })).toBe(false)
  expect(isItemsEqual(state, { ...state, rightWidth: 200 })).toBe(false)
  expect(isItemsEqual(state, { ...state, renderIndicators: false })).toBe(false)
  expect(isCssEqual(state, { ...state, wordWrap: false })).toBe(false)
  expect(isCssEqual(state, { ...state, visibleLinesRight: [line(1, 'other')] })).toBe(false)
})

test('handleSettingsChanged re-reads diffEditor.wordWrap and diffEditor.renderIndicators', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (key: string): Promise<unknown> => {
        const values: Record<string, unknown> = {
          'diffEditor.renderIndicators': false,
          'diffEditor.wordWrap': 'on',
        }
        return values[key]
      },
    }),
  )
  using _textMeasurementWorkerRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextWidth': async (): Promise<number> => 90,
  })

  const result = await handleSettingsChanged(createHorizontalScrollState({ charWidth: 9, fontFamily: 'monospace', fontSize: 12 }))

  expect(result).toMatchObject({ renderIndicators: false, wordWrap: true })
})
