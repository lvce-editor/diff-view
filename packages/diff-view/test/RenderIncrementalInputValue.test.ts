import { expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleGoToLineInput, setGoToLineValue } from '../src/parts/HandleGoToLineInput/HandleGoToLineInput.ts'
import { handleSearchInput, setSearchQuery } from '../src/parts/HandleSearchInput/HandleSearchInput.ts'
import { renderIncremental } from '../src/parts/RenderIncremental/RenderIncremental.ts'
import { showGoToLine } from '../src/parts/ShowGoToLine/ShowGoToLine.ts'

interface Patch {
  readonly key?: string
  readonly type: number
  readonly value?: unknown
}

const SetAttribute = 3

const getPatches = (oldState: DiffViewState, newState: DiffViewState): readonly Patch[] => {
  const command = renderIncremental(oldState, newState) as readonly [string, number, readonly Patch[]]
  return command[2]
}

const getValuePatches = (oldState: DiffViewState, newState: DiffViewState): readonly Patch[] => {
  return getPatches(oldState, newState).filter((patch) => patch.type === SetAttribute && patch.key === 'value')
}

const createState = (): DiffViewState => ({
  ...createDefaultState(),
  contentLeft: 'const weight = 1',
  contentRight: 'const weight = 2',
  height: 400,
  itemHeight: 20,
  renderModeLeft: 'text',
  renderModeRight: 'text',
  totalLineCount: 1,
  totalLineCountLeft: 1,
  totalLineCountRight: 1,
  width: 800,
})

test('renderIncremental does not set the value of the search input the user is typing in', async (): Promise<void> => {
  const oldState = setSearchQuery({ ...createState(), searchVisible: true }, 'w')
  // The input already holds 'wei' when the worker renders 'we'; setting 'we' would remove the 'i'.
  const newState = await handleSearchInput(oldState, 'we')

  expect(newState.searchQuery).toBe('we')
  expect(getValuePatches(oldState, newState)).toStrictEqual([])
})

test('renderIncremental sets the value of the search input when the query was changed by a command', (): void => {
  const oldState = setSearchQuery({ ...createState(), searchVisible: true }, 'w')
  const newState = setSearchQuery(oldState, 'we')

  expect(getValuePatches(oldState, newState)).toStrictEqual([{ key: 'value', type: SetAttribute, value: 'we' }])
})

test('renderIncremental creates a shown search input with the typed query', async (): Promise<void> => {
  const oldState = createState()
  const newState = await handleSearchInput({ ...oldState, searchVisible: true }, 'weight')

  expect(JSON.stringify(getPatches(oldState, newState))).toContain('"value":"weight"')
})

test('renderIncremental does not set the value of the go to line input the user is typing in', (): void => {
  const oldState = setGoToLineValue(showGoToLine(createState()), '1')
  const newState = handleGoToLineInput(oldState, '12')

  expect(getValuePatches(oldState, newState)).toStrictEqual([])
})

test('renderIncremental clears the go to line input when it is shown again', (): void => {
  const oldState = handleGoToLineInput(showGoToLine(createState()), '12')
  const newState = showGoToLine(oldState)

  expect(getValuePatches(oldState, newState)).toStrictEqual([{ key: 'value', type: SetAttribute, value: '' }])
})
