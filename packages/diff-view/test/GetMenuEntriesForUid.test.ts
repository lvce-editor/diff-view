import { beforeEach, expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffViewStates from '../src/parts/DiffViewStates/DiffViewStates.ts'
import { getMenuEntriesForUid } from '../src/parts/GetMenuEntriesForUid/GetMenuEntriesForUid.ts'
import * as MenuEntryId from '../src/parts/MenuEntryId/MenuEntryId.ts'
import * as MenuItemFlags from '../src/parts/MenuItemFlags/MenuItemFlags.ts'

beforeEach(() => {
  DiffViewStates.clear()
})

test('getMenuEntriesForUid uses the state of the view', (): void => {
  const uid = 7
  const state = { ...createDefaultState(), diffMode: 'inline' as const, id: uid }
  DiffViewStates.set(uid, state, state)

  const result = getMenuEntriesForUid(uid, { menuId: MenuEntryId.Diff, side: 'right' })

  expect(result.find((entry) => entry.id === 'toggleInlineView')?.flags).toBe(MenuItemFlags.Checked)
  expect(result.map((entry) => entry.id)).toContain('paste')
})

test('getMenuEntriesForUid omits cut and paste on the left side', (): void => {
  const uid = 7
  const state = { ...createDefaultState(), id: uid }
  DiffViewStates.set(uid, state, state)

  const result = getMenuEntriesForUid(uid, { menuId: MenuEntryId.Diff, side: 'left' })

  expect(result.map((entry) => entry.id)).not.toContain('cut')
  expect(result.map((entry) => entry.id)).not.toContain('paste')
  expect(result.map((entry) => entry.id)).toContain('copy')
})

test('getMenuEntriesForUid falls back to default entries for an unknown uid', (): void => {
  const result = getMenuEntriesForUid(404)

  expect(result.map((entry) => entry.id)).toContain('cut')
  expect(result.find((entry) => entry.id === 'toggleInlineView')?.flags).toBe(MenuItemFlags.Unchecked)
})

test('getMenuEntriesForUid returns the More Actions entries for the More Actions menu', (): void => {
  const uid = 7
  const state = { ...createDefaultState(), hideUnchangedRegions: true, id: uid, showWhitespace: true }
  DiffViewStates.set(uid, state, state)

  const result = getMenuEntriesForUid(uid, { menuId: MenuEntryId.MoreActions })

  expect(result.map((entry) => entry.id)).toStrictEqual([
    'toggleInlineView',
    'showWhitespaceDifferences',
    'collapseUnchangedRegions',
    'swapSides',
    'separator',
    'openAccessibleDiffViewer',
    'separator',
    'stageSelectedRanges',
    'revertSelectedRanges',
  ])
  expect(result.find((entry) => entry.id === 'toggleInlineView')?.flags).toBe(MenuItemFlags.Unchecked)
  expect(result.find((entry) => entry.id === 'showWhitespaceDifferences')?.flags).toBe(MenuItemFlags.Checked)
  expect(result.find((entry) => entry.id === 'collapseUnchangedRegions')?.flags).toBe(MenuItemFlags.Checked)
})
