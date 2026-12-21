import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as MenuItemFlags from '../MenuItemFlags/MenuItemFlags.ts'

const menuEntrySeparator: MenuEntry = {
  command: '',
  flags: MenuItemFlags.Separator,
  id: 'separator',
  label: '',
}

const getCheckedFlags = (checked: boolean): number => {
  return checked ? MenuItemFlags.Checked : MenuItemFlags.Unchecked
}

// The secondary diff actions of the "More Actions..." toolbar button, like VS Code's diff editor title menu.
export const getMoreActionsMenuEntries = (state: DiffViewState): readonly MenuEntry[] => {
  const { diffMode, hideUnchangedRegions, showWhitespace } = state
  return [
    {
      command: 'DiffView.toggleDiffMode',
      flags: getCheckedFlags(diffMode === 'inline'),
      id: 'toggleInlineView',
      label: DiffStrings.toggleInlineView(),
    },
    {
      command: 'DiffView.toggleWhitespace',
      flags: getCheckedFlags(showWhitespace),
      id: 'showWhitespaceDifferences',
      label: DiffStrings.showLeadingTrailingWhitespaceDifferences(),
    },
    {
      command: 'DiffView.toggleCollapseUnchangedRegions',
      flags: getCheckedFlags(hideUnchangedRegions),
      id: 'collapseUnchangedRegions',
      label: DiffStrings.collapseUnchangedRegionsTitle(),
    },
    {
      command: 'DiffView.swapSides',
      flags: MenuItemFlags.None,
      id: 'swapSides',
      label: DiffStrings.swapSides(),
    },
    menuEntrySeparator,
    {
      command: 'DiffView.accessibleDiffViewerNext',
      flags: MenuItemFlags.None,
      id: 'openAccessibleDiffViewer',
      label: DiffStrings.openAccessibleDiffViewer(),
    },
    menuEntrySeparator,
    {
      command: 'DiffView.stageSelectedRanges',
      flags: MenuItemFlags.RestoreFocus,
      id: 'stageSelectedRanges',
      label: DiffStrings.stageSelectedRanges(),
    },
    {
      command: 'DiffView.revertSelectedRanges',
      flags: MenuItemFlags.RestoreFocus,
      id: 'revertSelectedRanges',
      label: DiffStrings.revertSelectedRanges(),
    },
  ]
}
