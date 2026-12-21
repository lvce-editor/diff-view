import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { diff } from '../src/parts/Diff/Diff.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'

test('diff returns the renderers for changed state groups', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    deltaY: 1,
    focus: 1,
    height: 200,
    inputValue: 'changed',
  }

  expect(diff(oldState, newState)).toStrictEqual([
    DiffType.RenderIncremental,
    DiffType.RenderValue,
    DiffType.RenderCss,
    DiffType.RenderFocus,
    DiffType.RenderFocusContext,
  ])
})

test('diff returns no renderers when states are equal', (): void => {
  const state = createDefaultState()

  expect(diff(state, state)).toStrictEqual([])
})

test('diff returns incremental renderer when right content changes without line count changes', (): void => {
  const oldState = {
    ...createDefaultState(),
    contentRight: 'beta',
    // Wide enough that neither line overflows, so the horizontal scroll range stays the same.
    rightWidth: 1000,
  }
  const newState = {
    ...oldState,
    contentRight: 'gamma beta',
  }

  expect(diff(oldState, newState)).toStrictEqual([DiffType.RenderIncremental])
})

test('diff returns incremental renderer when show whitespace changes', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    showWhitespace: true,
  }

  expect(diff(oldState, newState)).toStrictEqual([DiffType.RenderIncremental])
})

test('diff returns css renderer when right cursor position changes', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    rightEditor: {
      cursorColumnIndex: 2,
      cursorRowIndex: 3,
    },
  }

  expect(diff(oldState, newState)).toStrictEqual([DiffType.RenderCss])
})
