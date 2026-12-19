import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffViewStates from '../src/parts/DiffViewStates/DiffViewStates.ts'
import { renderActions2 } from '../src/parts/RenderActions/RenderActions.ts'

test('renderActions2 renders the actions of the current diff view state', () => {
  const uid = 4321
  const oldState = { ...createDefaultState(), id: uid }
  const newState = { ...oldState, diffMode: 'inline' as const, showWhitespace: true }
  DiffViewStates.set(uid, oldState, newState)

  const dom = renderActions2(uid)

  const buttons = dom.filter((node) => node.type === VirtualDomElements.Button)
  expect(buttons.find((node) => node.className.includes(ClassNames.DiffEditorModeToggle))?.title).toBe('Switch to Side by side diff')
  expect(buttons.find((node) => node.className.includes(ClassNames.DiffEditorWhitespaceToggle))?.['aria-pressed']).toBe('true')
})
