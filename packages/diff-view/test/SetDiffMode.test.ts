import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { setDiffMode } from '../src/parts/SetDiffMode/SetDiffMode.ts'

test('setDiffMode switches to inline mode and recomputes scroll state for expanded diff rows', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'same\nbefore\nshared',
    contentRight: 'same\nafter\nshared',
    height: 40,
    itemHeight: 20,
    minimumSliderSize: 30,
    totalLineCount: 3,
  }

  const result = setDiffMode(state, 'inline')

  expect(result).toMatchObject({
    deltaY: 0,
    diffMode: 'inline',
    finalDeltaY: 40,
    maxLineY: 2,
    minLineY: 0,
    totalLineCount: 4,
  })
})

test('setDiffMode returns the same state when mode is unchanged', (): void => {
  const state = {
    ...createDefaultState(),
    diffMode: 'inline' as const,
  }

  const result = setDiffMode(state, 'inline')

  expect(result).toBe(state)
})

test('setDiffMode switches back to side-by-side mode', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'same\nbefore\nshared',
    contentRight: 'same\nafter\nshared',
    diffMode: 'inline' as const,
    height: 40,
    itemHeight: 20,
    minimumSliderSize: 30,
    totalLineCount: 4,
  }

  const result = setDiffMode(state, 'side-by-side')

  expect(result).toMatchObject({
    diffMode: 'side-by-side',
    finalDeltaY: 20,
    maxLineY: 2,
    minLineY: 0,
    totalLineCount: 3,
  })
})

test('setDiffMode moves the focus of the original side to the modified text in inline mode', (): void => {
  const state = {
    ...createDefaultState(),
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    focusVersion: 3,
  }

  const result = setDiffMode(state, 'inline')

  expect(result.focus).toBe(DiffEditorWhenExpression.FocusDiffEditorText)
  expect(result.focusVersion).toBe(4)
  expect(setDiffMode({ ...state, diffMode: 'inline' }, 'side-by-side').focus).toBe(DiffEditorWhenExpression.FocusDiffEditorOriginal)
})
