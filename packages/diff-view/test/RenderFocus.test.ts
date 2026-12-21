import { expect, test } from '@jest/globals'
import { ViewletCommand, WhenExpression } from '@lvce-editor/constants'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { renderFocus } from '../src/parts/RenderFocus/RenderFocus.ts'

test('renderFocus focuses the hidden diff editor input when the editor receives focus', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: DiffEditorWhenExpression.FocusDiffEditorText,
    id: 7,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([ViewletCommand.FocusSelector, 7, '.DiffEditorInput'])
})

test('renderFocus focuses the search input when the search input receives focus', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: DiffEditorWhenExpression.FocusDiffSearchInput,
    id: 7,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([ViewletCommand.FocusSelector, 7, '.DiffSearchInput'])
})

test('renderFocus focuses the go to line input when it receives focus', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: DiffEditorWhenExpression.FocusDiffGoToLineInput,
    id: 7,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([ViewletCommand.FocusSelector, 7, '.DiffGoToLineInput'])
})

test('renderFocus focuses the focused row of the accessible diff viewer', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    id: 7,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([ViewletCommand.FocusSelector, 7, '.DiffAccessibleViewerRowFocused'])
})

test('renderFocus returns no command for non-editor focus', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: WhenExpression.Empty,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([])
})

test('renderFocus focuses the hidden text area of the original side when the original side receives focus', (): void => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    focus: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    id: 7,
  }

  expect(renderFocus(oldState, newState)).toStrictEqual([ViewletCommand.FocusSelector, 7, '.DiffEditorOriginalInput'])
})
