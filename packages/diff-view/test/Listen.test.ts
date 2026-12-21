import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as CommandMap from '../src/parts/CommandMap/CommandMap.ts'
import { getCommandIds } from '../src/parts/DiffViewStates/DiffViewStates.ts'
import * as Listen from '../src/parts/Listen/Listen.ts'

test('listen - registers commands with command map', async (): Promise<void> => {
  RendererWorker.registerMockRpc(CommandMap.commandMap)
  await expect(Listen.listen()).rejects.toThrow('module is not in web worker scope')
  const commandIds = getCommandIds()
  expect(commandIds.length).toBeGreaterThan(0)
})

test('listen - attempts to create and set RPC client', async (): Promise<void> => {
  RendererWorker.registerMockRpc(CommandMap.commandMap)
  await expect(Listen.listen()).rejects.toThrow('module is not in web worker scope')
  const commandIds = getCommandIds()
  expect(commandIds.length).toBeGreaterThan(0)
})
