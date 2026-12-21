import { expect, test } from '@jest/globals'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import { getQuickPickMenuEntries } from '../src/parts/GetQuickPickMenuEntries/GetQuickPickMenuEntries.ts'

test('getQuickPickMenuEntries lists the diff commands for the command palette', (): void => {
  expect(getQuickPickMenuEntries()).toStrictEqual([
    { id: 'DiffView.toggleDiffMode', label: 'Compare: Toggle Inline View' },
    { id: 'DiffView.toggleCollapseUnchangedRegions', label: 'Diff Editor: Toggle Collapse Unchanged Regions' },
    { id: 'DiffView.jumpToNextChange', label: 'Diff Editor: Go to Next Change' },
    { id: 'DiffView.jumpToPreviousChange', label: 'Diff Editor: Go to Previous Change' },
    { id: 'DiffView.swapSides', label: 'Diff Editor: Swap Sides' },
    { id: 'DiffView.toggleWhitespace', label: 'Diff Editor: Toggle Leading/Trailing Whitespace Differences' },
    { id: 'DiffView.accessibleDiffViewerNext', label: 'Accessible Diff Viewer: Go to Next Difference' },
    { id: 'DiffView.accessibleDiffViewerPrevious', label: 'Accessible Diff Viewer: Go to Previous Difference' },
  ])
})

test('every command palette entry runs an existing diff view command', (): void => {
  for (const { id } of getQuickPickMenuEntries()) {
    expect(commandMap).toHaveProperty([id])
  }
})

test('the command palette entries are exposed to the renderer worker', (): void => {
  expect(commandMap['DiffView.getQuickPickMenuEntries']).toBe(getQuickPickMenuEntries)
})
