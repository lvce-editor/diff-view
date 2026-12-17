import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as CommandMap from '../src/parts/CommandMap/CommandMap.ts'
import { getCommandIds } from '../src/parts/DiffViewStates/DiffViewStates.ts'
import * as Main from '../src/parts/Main/Main.ts'

test('main calls listen', async () => {
  RendererWorker.registerMockRpc(CommandMap.commandMap)
  await expect(Main.main()).rejects.toThrow('module is not in web worker scope')
  const commandIds = getCommandIds()
  expect(commandIds.length).toBeGreaterThan(0)
  expect(commandIds).toContain('showSearch')
  expect(commandIds).toContain('hideSearch')
})

test('handles listen error', async () => {
  RendererWorker.registerMockRpc(CommandMap.commandMap)
  await expect(Main.main()).rejects.toThrow('module is not in web worker scope')
})
