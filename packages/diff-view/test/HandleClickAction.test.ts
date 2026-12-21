import { expect, test } from '@jest/globals'
import { DiffWorker, ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'
import * as InlineDiffChangeType from '../src/parts/InlineDiffChangeType/InlineDiffChangeType.ts'

test('handleClickAction toggles diff mode for the mode toggle action and remembers the choice', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.update'() {},
  })
  const state = createDefaultState()

  const result = await handleClickAction(state, ActionName.ToggleDiffMode)

  expect(result.diffMode).toBe('inline')
  expect(mockRpc.invocations).toStrictEqual([['Preferences.update', { 'diffEditor.renderSideBySide': false }]])
})

test('handleClickAction opens the modified file for the open file action', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri'() {},
  })
  const state = {
    ...createDefaultState(),
    uriRight: '/tmp/after.txt',
  }

  const result = await handleClickAction(state, ActionName.OpenFile)

  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { endColumnIndex: 0, endRowIndex: 0, focus: true, startColumnIndex: 0, startRowIndex: 0, uri: '/tmp/after.txt' }],
  ])
  expect(result).toBe(state)
})

test('handleClickAction toggles whitespace for the whitespace toggle action', async (): Promise<void> => {
  const state = createDefaultState()

  const result = await handleClickAction(state, ActionName.ToggleWhitespace)

  expect(result.showWhitespace).toBe(true)
})

test('handleClickAction reverts the hunk named by a revert action', async (): Promise<void> => {
  using mockRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      return []
    },
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'a\nc',
    contentRight: 'a\nb\nc',
    errorLeftMessage: '',
    errorRightMessage: '',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
      { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
      { leftIndex: 1, rightIndex: 2, type: InlineDiffChangeType.None },
    ],
    renderModeLeft: 'text' as const,
    renderModeRight: 'text' as const,
  }

  const result = await handleClickAction(state, 'revertBlock:0')

  expect(mockRpc.invocations.length).toBeGreaterThan(0)
  expect(result.contentRight).toBe('a\nc')
})

test('handleClickAction stages the hunk named by a stage action', async (): Promise<void> => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.executeCommand'() {},
  })
  const state = {
    ...createDefaultState(),
    contentLeft: 'a\nc',
    contentRight: 'a\nb\nc',
    errorLeftMessage: '',
    errorRightMessage: '',
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: InlineDiffChangeType.None },
      { leftIndex: -1, rightIndex: 1, type: InlineDiffChangeType.Insertion },
      { leftIndex: 1, rightIndex: 2, type: InlineDiffChangeType.None },
    ],
    renderModeLeft: 'text' as const,
    renderModeRight: 'text' as const,
    uriRight: '/tmp/after.txt',
  }

  const result = await handleClickAction(state, 'stageBlock:0')

  expect(mockRpc.invocations).toStrictEqual([['Extensions.executeCommand', 'git.stageRanges', '/tmp/after.txt', [{ end: 2, start: 1 }]]])
  expect(result).toBe(state)
})

test('handleClickAction ignores unknown actions', async (): Promise<void> => {
  const state = createDefaultState()

  const result = await handleClickAction(state, 'unknown')

  expect(result).toBe(state)
})

test('handleClickAction opens the More Actions menu at the click position and does not change state', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })
  const state = createDefaultState()

  const result = await handleClickAction(state, ActionName.MoreActions, 640, 24)

  expect(mockRpc.invocations).toStrictEqual([['ContextMenu.show2', 1, 321_679, 640, 24, { menuId: 321_679 }]])
  expect(result).toBe(state)
})
