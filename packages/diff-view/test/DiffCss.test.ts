import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffCss/DiffCss.ts'

test('isEqual returns false when cached scroll bar background image changes', (): void => {
  const oldState = {
    ...createDefaultState(),
    scrollBarBackgroundImage: 'none',
  }
  const newState = {
    ...oldState,
    scrollBarBackgroundImage: 'linear-gradient(to bottom, transparent 0%, red 0%, red 50%, transparent 50%)',
  }

  expect(isEqual(oldState, newState)).toBe(false)
})

test('isEqual returns false when right cursor position changes', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    rightEditor: {
      cursorColumnIndex: 2,
      cursorRowIndex: 3,
    },
  }

  expect(isEqual(oldState, newState)).toBe(false)
})

test('isEqual invalidates cursor layout when the alignment changes without moving the document cursor', () => {
  // Wide panes, so the content changes below do not change the horizontal scroll range.
  const state = { ...createDefaultState(), leftWidth: 1000, rightWidth: 1000 }
  expect(isEqual(state, { ...state, inlineChanges: [{ leftIndex: 0, rightIndex: 0, type: 2 }] })).toBe(false)
  expect(isEqual(state, { ...state, contentLeft: 'changed' })).toBe(true)
  expect(isEqual(state, { ...state, contentRight: 'changed' })).toBe(true)
})

test('isEqual invalidates search scroll bar markers only while search is active', () => {
  const state = createDefaultState()
  const searchState = { ...state, searchQuery: 'alpha', searchVisible: true }
  expect(isEqual(state, { ...state, searchQuery: 'alpha' })).toBe(true)
  expect(isEqual(state, searchState)).toBe(false)
  expect(isEqual(searchState, { ...searchState, contentRight: 'changed' })).toBe(false)
  expect(isEqual(searchState, { ...searchState, searchQuery: 'beta' })).toBe(false)
  expect(isEqual(searchState, { ...searchState })).toBe(true)
})

test('isEqual invalidates horizontal scroll css when a pane scrolls horizontally', () => {
  const state = { ...createDefaultState(), contentLeft: 'x'.repeat(200), contentRight: 'y'.repeat(200), leftWidth: 300, rightWidth: 300 }
  expect(isEqual(state, { ...state, deltaXLeft: 50 })).toBe(false)
  expect(isEqual(state, { ...state, deltaXRight: 50 })).toBe(false)
})

test('isEqual invalidates horizontal scroll css when the content starts to overflow', () => {
  const state = { ...createDefaultState(), contentRight: 'short', rightWidth: 300 }
  expect(isEqual(state, { ...state, contentRight: 'y'.repeat(200) })).toBe(false)
})
