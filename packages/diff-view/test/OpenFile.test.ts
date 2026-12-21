import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { openFile } from '../src/parts/OpenFile/OpenFile.ts'

test('openFile opens the modified file at the cursor position', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri'() {},
  })
  const state = {
    ...createDefaultState(),
    rightEditor: {
      cursorColumnIndex: 3,
      cursorRowIndex: 39,
    },
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await openFile(state)

  expect(mockRpc.invocations).toStrictEqual([
    [
      'Main.openUri',
      {
        endColumnIndex: 3,
        endRowIndex: 39,
        focus: true,
        startColumnIndex: 3,
        startRowIndex: 39,
        uri: '/tmp/after.txt',
      },
    ],
  ])
  expect(result).toBe(state)
})

test('openFile does nothing without a modified file', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri'() {},
  })
  const state = {
    ...createDefaultState(),
    uriRight: '',
  }

  const result = await openFile(state)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(result).toBe(state)
})
