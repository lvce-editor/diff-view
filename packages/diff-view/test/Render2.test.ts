import { beforeEach, expect, jest, test } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as DiffViewStates from '../src/parts/DiffViewStates/DiffViewStates.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as Render2 from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  DiffViewStates.clear()
})

test('render2 queues renderer commands and returns a lightweight commit marker', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 1
  const oldState = { ...createDefaultState(), id: uid }
  const newState = { ...oldState, inputValue: 'commit message' }
  DiffViewStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderValue])

  expect(queueCommands).toHaveBeenCalledWith(uid, [[ViewletCommand.SetValueByName, uid, InputName.DiffEditorInput, 'commit message']])
  expect(result).toStrictEqual([['Viewlet.commitPending', uid, 17]])
})

test('render2 skips queueCommands when there are no renderer process commands', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 23)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 2
  const oldState = { ...createDefaultState(), id: uid }
  const newState = { ...oldState, focus: 3 }
  DiffViewStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderFocusContext])

  expect(queueCommands).not.toHaveBeenCalled()
  expect(result).toStrictEqual([[ViewletCommand.SetFocusContext, uid, 3]])
})

test('render2 also renders state changes made after diff2 computed its result', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 29)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 3
  const oldState = { ...createDefaultState(), id: uid }
  const newState = { ...oldState, focus: 3, inputValue: 'typed while diffing' }
  DiffViewStates.set(uid, oldState, newState)

  // diff2 ran before the input value changed, so its result only contains the focus change.
  const result = await Render2.render2(uid, [DiffType.RenderFocusContext])

  expect(queueCommands).toHaveBeenCalledWith(uid, [[ViewletCommand.SetValueByName, uid, InputName.DiffEditorInput, 'typed while diffing']])
  expect(result).toStrictEqual([
    [ViewletCommand.SetFocusContext, uid, 3],
    ['Viewlet.commitPending', uid, 29],
  ])
})
