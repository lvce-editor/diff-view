import { beforeEach, expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { diff2 } from '../src/parts/Diff2/Diff2.ts'
import * as Diff from '../src/parts/Diff/Diff.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as DiffViewStates from '../src/parts/DiffViewStates/DiffViewStates.ts'
import { render2 } from '../src/parts/Render2/Render2.ts'
import { renderIncremental } from '../src/parts/RenderIncremental/RenderIncremental.ts'
import { saveState } from '../src/parts/SaveState/SaveState.ts'
import * as ScrollPositionCache from '../src/parts/ScrollPositionCache/ScrollPositionCache.ts'

beforeEach(() => {
  DiffViewStates.clear()
  ScrollPositionCache.clear()
})

test('saveState returns the persisted subset of the current state', (): void => {
  const uid = 21
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 12,
    inputValue: 'saved-value',
    maxLineY: 4,
    minLineY: 1,
    root: '/tmp/project',
  }

  DiffViewStates.set(uid, oldState, newState)

  expect(saveState(uid)).toStrictEqual({
    deltaXLeft: 0,
    deltaXRight: 0,
    deltaY: 12,
    inputValue: 'saved-value',
    maxLineY: 4,
    minLineY: 1,
    root: '/tmp/project',
  })
})

test('diff2 returns the diff modules selected for the stored state pair', (): void => {
  const uid = 22
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 1,
    focus: 1,
    height: 200,
    inputValue: 'changed',
  }

  DiffViewStates.set(uid, oldState, newState)

  expect(diff2(uid)).toStrictEqual(Diff.diff(oldState, newState))
  expect(diff2(uid)).toStrictEqual([
    DiffType.RenderIncremental,
    DiffType.RenderValue,
    DiffType.RenderCss,
    DiffType.RenderFocus,
    DiffType.RenderFocusContext,
  ])
})

test('diff includes item render when search visibility changes', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    searchVisible: true,
  }

  expect(Diff.diff(oldState, newState)).toContain(DiffType.RenderIncremental)
})

test('renderIncremental returns an empty patch list for identical dom trees', (): void => {
  const state = createDefaultState()

  expect(renderIncremental(state, state)).toStrictEqual(['Viewlet.setPatches', 1, []])
})

test('render2 stores the latest state before applying render commands', (): void => {
  const uid = 23
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 2,
    inputValue: 'rendered-value',
    maxLineY: 3,
    minLineY: 1,
    root: '/tmp/rendered',
  }

  DiffViewStates.set(uid, oldState, newState)

  // An empty diff result still renders the changes, because render2 marks this state as rendered.
  const commands = render2(uid, [])

  expect(Array.isArray(commands) && commands.length > 0).toBe(true)
  expect(DiffViewStates.get(uid).oldState).toBe(newState)
  expect(saveState(uid)).toStrictEqual({
    deltaXLeft: 0,
    deltaXRight: 0,
    deltaY: 2,
    inputValue: 'rendered-value',
    maxLineY: 3,
    minLineY: 1,
    root: '/tmp/rendered',
  })
})

test('render2 remembers the scroll position so a reopened diff can return to it', async (): Promise<void> => {
  const uid = 24
  const uri = 'diff://memfs:///before.txt<->memfs:///after.txt'
  const oldState = { ...createDefaultState(), contentLeft: 'before', contentRight: 'after', id: uid, initial: false, uri }
  const newState = { ...oldState, deltaXLeft: 3, minLineY: 12 }

  DiffViewStates.set(uid, oldState, newState)
  await render2(uid, [])

  expect(ScrollPositionCache.get(uri, 'before', 'after')).toStrictEqual({ deltaXLeft: 3, deltaXRight: 0, minLineY: 12 })
})
