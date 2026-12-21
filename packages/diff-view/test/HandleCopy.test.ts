import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { handleCopy } from '../src/parts/HandleCopy/HandleCopy.ts'

const createState = (overrides: Partial<DiffViewState>): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'import a\n\nexport b',
    contentRight: 'import a\n\nexport c\n',
    ...overrides,
  }
}

test('handleCopy writes the selection of the modified side, keeping empty lines', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': async (): Promise<void> => {},
  })
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    rightEditor: { cursorColumnIndex: 0, cursorRowIndex: 3 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  })

  const result = await handleCopy(state)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'import a\n\nexport c\n']])
})

test('handleCopy joins the lines with the line ending of the copied file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': async (): Promise<void> => {},
  })
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    leftEditor: { cursorColumnIndex: 8, cursorRowIndex: 2 },
    lineEndingLeft: '\r\n',
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  })

  await handleCopy(state)

  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'import a\r\n\r\nexport b']])
})

test('handleCopy copies a partial range across lines', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': async (): Promise<void> => {},
  })
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    // The cursor before the anchor: from "a" on the first line to "exp" on the third.
    rightEditor: { cursorColumnIndex: 7, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 3, cursorRowIndex: 2 },
  })

  await handleCopy(state)

  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'a\n\nexp']])
})

test('handleCopy copies the modified side in inline mode, without deleted lines', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ClipBoard.writeText': async (): Promise<void> => {},
  })
  const state = createState({
    contentLeft: 'same\nbefore\n\nshared',
    contentRight: 'same\nafter\n\nshared',
    diffMode: 'inline',
    // A stale focus of the original side does not apply in inline mode.
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    leftEditor: { cursorColumnIndex: 6, cursorRowIndex: 3 },
    rightEditor: { cursorColumnIndex: 6, cursorRowIndex: 3 },
    selectionAnchorLeft: { cursorColumnIndex: 0, cursorRowIndex: 0 },
    selectionAnchorRight: { cursorColumnIndex: 0, cursorRowIndex: 0 },
  })

  await handleCopy(state)

  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'same\nafter\n\nshared']])
})

test('handleCopy writes nothing without a selection', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state = createState({
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    rightEditor: { cursorColumnIndex: 2, cursorRowIndex: 0 },
  })

  const result = await handleCopy(state)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})
