import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getMenuEntries } from '../src/parts/GetMenuEntries/GetMenuEntries.ts'
import * as MenuItemFlags from '../src/parts/MenuItemFlags/MenuItemFlags.ts'

test('getMenuEntries', (): void => {
  expect(getMenuEntries(createDefaultState())).toStrictEqual([
    {
      command: 'DiffView.openFile',
      flags: MenuItemFlags.None,
      id: 'openFile',
      label: 'Open File',
    },
    {
      command: 'DiffView.handleCut',
      flags: MenuItemFlags.RestoreFocus,
      id: 'cut',
      label: 'Cut',
    },
    {
      command: 'DiffView.handleCopy',
      flags: MenuItemFlags.RestoreFocus,
      id: 'copy',
      label: 'Copy',
    },
    {
      command: 'DiffView.handlePaste',
      flags: MenuItemFlags.RestoreFocus,
      id: 'paste',
      label: 'Paste',
    },
    {
      command: 'DiffView.stageSelectedRanges',
      flags: MenuItemFlags.RestoreFocus,
      id: 'stageSelectedRanges',
      label: 'Stage Selected Ranges',
    },
    {
      command: 'DiffView.revertSelectedRanges',
      flags: MenuItemFlags.RestoreFocus,
      id: 'revertSelectedRanges',
      label: 'Revert Selected Ranges',
    },
    {
      command: 'DiffView.toggleDiffMode',
      flags: MenuItemFlags.Unchecked,
      id: 'toggleInlineView',
      label: 'Toggle Inline View',
    },
    {
      command: 'DiffView.toggleWhitespace',
      flags: MenuItemFlags.Unchecked,
      id: 'showWhitespaceDifferences',
      label: 'Show Leading/Trailing Whitespace Differences',
    },
  ])
})

test('getMenuEntries - left side omits cut and paste', (): void => {
  const result = getMenuEntries(createDefaultState(), 'left')

  expect(result.map((entry) => entry.id)).toStrictEqual([
    'openFile',
    'copy',
    'stageSelectedRanges',
    'revertSelectedRanges',
    'toggleInlineView',
    'showWhitespaceDifferences',
  ])
})

test('getMenuEntries - checks toggle inline view in inline mode', (): void => {
  const state = { ...createDefaultState(), diffMode: 'inline' as const }

  const entry = getMenuEntries(state).find((item) => item.id === 'toggleInlineView')

  expect(entry?.flags).toBe(MenuItemFlags.Checked)
})

test('getMenuEntries - checks whitespace differences when shown', (): void => {
  const state = { ...createDefaultState(), showWhitespace: true }

  const entry = getMenuEntries(state).find((item) => item.id === 'showWhitespaceDifferences')

  expect(entry?.flags).toBe(MenuItemFlags.Checked)
})
