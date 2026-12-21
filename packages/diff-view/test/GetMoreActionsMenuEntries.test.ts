import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getMoreActionsMenuEntries } from '../src/parts/GetMoreActionsMenuEntries/GetMoreActionsMenuEntries.ts'
import * as MenuItemFlags from '../src/parts/MenuItemFlags/MenuItemFlags.ts'

test('getMoreActionsMenuEntries lists the secondary diff actions with their commands', (): void => {
  const result = getMoreActionsMenuEntries(createDefaultState())

  expect(result.map(({ command, label }) => [label, command])).toStrictEqual([
    ['Toggle Inline View', 'DiffView.toggleDiffMode'],
    ['Show Leading/Trailing Whitespace Differences', 'DiffView.toggleWhitespace'],
    ['Collapse Unchanged Regions', 'DiffView.toggleCollapseUnchangedRegions'],
    ['Swap Sides', 'DiffView.swapSides'],
    ['', ''],
    ['Open Accessible Diff Viewer', 'DiffView.accessibleDiffViewerNext'],
    ['', ''],
    ['Stage Selected Ranges', 'DiffView.stageSelectedRanges'],
    ['Revert Selected Ranges', 'DiffView.revertSelectedRanges'],
  ])
  expect(result.filter((entry) => entry.flags === MenuItemFlags.Separator)).toHaveLength(2)
})

test('getMoreActionsMenuEntries checks the toggles of the current state', (): void => {
  const state = { ...createDefaultState(), diffMode: 'inline' as const, hideUnchangedRegions: false, showWhitespace: false }

  const result = getMoreActionsMenuEntries(state)

  expect(result.find((entry) => entry.id === 'toggleInlineView')?.flags).toBe(MenuItemFlags.Checked)
  expect(result.find((entry) => entry.id === 'showWhitespaceDifferences')?.flags).toBe(MenuItemFlags.Unchecked)
  expect(result.find((entry) => entry.id === 'collapseUnchangedRegions')?.flags).toBe(MenuItemFlags.Unchecked)
})
