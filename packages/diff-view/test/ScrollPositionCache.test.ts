import { beforeEach, expect, test } from '@jest/globals'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ScrollPositionCache from '../src/parts/ScrollPositionCache/ScrollPositionCache.ts'

beforeEach(() => {
  ScrollPositionCache.clear()
})

const createState = (overrides: Partial<DiffViewState>): DiffViewState => {
  return {
    ...createDefaultState(),
    contentLeft: 'before',
    contentRight: 'after',
    id: 1,
    initial: false,
    uri: 'diff://memfs:///before.txt<->memfs:///after.txt',
    ...overrides,
  }
}

test('remember stores the scroll position of a rendered diff', (): void => {
  const state = createState({ deltaXLeft: 5, deltaXRight: 7, minLineY: 40 })
  const { uri } = state
  ScrollPositionCache.remember(state, state)
  expect(ScrollPositionCache.get(uri, 'before', 'after')).toStrictEqual({ deltaXLeft: 5, deltaXRight: 7, minLineY: 40 })
})

test('get returns undefined when the content changed since the position was remembered', (): void => {
  const state = createState({ minLineY: 40 })
  const { uri } = state
  ScrollPositionCache.remember(state, state)
  expect(ScrollPositionCache.get(uri, 'before', 'changed')).toBeUndefined()
})

test('get returns undefined for a diff that was never rendered', (): void => {
  expect(ScrollPositionCache.get('diff://memfs:///a.txt<->memfs:///b.txt', 'before', 'after')).toBeUndefined()
})

test('remember ignores a view whose content is not loaded yet', (): void => {
  const state = createState({ initial: true, minLineY: 40 })
  const { uri } = state
  ScrollPositionCache.remember(state, state)
  expect(ScrollPositionCache.get(uri, 'before', 'after')).toBeUndefined()
})

test('remember keeps the latest position and the content after an edit', (): void => {
  const oldState = createState({ minLineY: 40 })
  ScrollPositionCache.remember(oldState, oldState)
  const scrolledState = { ...oldState, minLineY: 60 }
  ScrollPositionCache.remember(oldState, scrolledState)
  expect(ScrollPositionCache.get(oldState.uri, 'before', 'after')).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0, minLineY: 60 })
  const editedState = { ...scrolledState, contentRight: 'edited' }
  ScrollPositionCache.remember(scrolledState, editedState)
  expect(ScrollPositionCache.get(oldState.uri, 'before', 'after')).toBeUndefined()
  expect(ScrollPositionCache.get(oldState.uri, 'before', 'edited')).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0, minLineY: 60 })
})

test('remember hashes the content again when another view of the same diff renders', (): void => {
  const first = createState({ id: 1, minLineY: 10 })
  ScrollPositionCache.remember(first, first)
  const second = createState({ contentRight: 'other', id: 2, minLineY: 20 })
  ScrollPositionCache.remember(second, second)
  expect(ScrollPositionCache.get(first.uri, 'before', 'other')).toStrictEqual({ deltaXLeft: 0, deltaXRight: 0, minLineY: 20 })
})

test('remember drops the least recently rendered diff when the cache is full', (): void => {
  for (let index = 0; index <= 100; index++) {
    const state = createState({ minLineY: index, uri: `diff://memfs:///before-${index}.txt<->memfs:///after.txt` })
    ScrollPositionCache.remember(state, state)
  }
  expect(ScrollPositionCache.get('diff://memfs:///before-0.txt<->memfs:///after.txt', 'before', 'after')).toBeUndefined()
  expect(ScrollPositionCache.get('diff://memfs:///before-1.txt<->memfs:///after.txt', 'before', 'after')).toStrictEqual({
    deltaXLeft: 0,
    deltaXRight: 0,
    minLineY: 1,
  })
  expect(ScrollPositionCache.get('diff://memfs:///before-100.txt<->memfs:///after.txt', 'before', 'after')).toStrictEqual({
    deltaXLeft: 0,
    deltaXRight: 0,
    minLineY: 100,
  })
})
