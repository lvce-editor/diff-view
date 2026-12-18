import type { ContextMenuSide } from '../ContextMenuSide/ContextMenuSide.ts'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as MenuItemFlags from '../MenuItemFlags/MenuItemFlags.ts'

const menuEntryCut: MenuEntry = {
  command: 'DiffView.handleCut',
  flags: MenuItemFlags.RestoreFocus,
  id: 'cut',
  label: DiffStrings.cut(),
}

const menuEntryCopy: MenuEntry = {
  command: 'DiffView.handleCopy',
  flags: MenuItemFlags.RestoreFocus,
  id: 'copy',
  label: DiffStrings.copy(),
}

const menuEntryPaste: MenuEntry = {
  command: 'DiffView.handlePaste',
  flags: MenuItemFlags.RestoreFocus,
  id: 'paste',
  label: DiffStrings.paste(),
}

const menuEntryOpenFile: MenuEntry = {
  command: 'DiffView.openFile',
  flags: MenuItemFlags.None,
  id: 'openFile',
  label: DiffStrings.openFile(),
}

const menuEntryRevertSelectedRanges: MenuEntry = {
  command: 'DiffView.revertSelectedRanges',
  flags: MenuItemFlags.RestoreFocus,
  id: 'revertSelectedRanges',
  label: DiffStrings.revertSelectedRanges(),
}

const menuEntryStageSelectedRanges: MenuEntry = {
  command: 'DiffView.stageSelectedRanges',
  flags: MenuItemFlags.RestoreFocus,
  id: 'stageSelectedRanges',
  label: DiffStrings.stageSelectedRanges(),
}

const getCheckedFlags = (checked: boolean): number => {
  return checked ? MenuItemFlags.Checked : MenuItemFlags.Unchecked
}

const getMenuEntryToggleInlineView = (state: DiffViewState): MenuEntry => {
  const { diffMode } = state
  return {
    command: 'DiffView.toggleDiffMode',
    flags: getCheckedFlags(diffMode === 'inline'),
    id: 'toggleInlineView',
    label: DiffStrings.toggleInlineView(),
  }
}

const getMenuEntryShowWhitespaceDifferences = (state: DiffViewState): MenuEntry => {
  const { showWhitespace } = state
  return {
    command: 'DiffView.toggleWhitespace',
    flags: getCheckedFlags(showWhitespace),
    id: 'showWhitespaceDifferences',
    label: DiffStrings.showLeadingTrailingWhitespaceDifferences(),
  }
}

// The left (original) pane is read-only, so it offers no Cut or Paste.
const getEditEntries = (side: ContextMenuSide): readonly MenuEntry[] => {
  if (side === 'left') {
    return [menuEntryCopy]
  }
  return [menuEntryCut, menuEntryCopy, menuEntryPaste]
}

export const getMenuEntries = (state: DiffViewState, side: ContextMenuSide = 'right'): readonly MenuEntry[] => {
  return [
    menuEntryOpenFile,
    ...getEditEntries(side),
    menuEntryStageSelectedRanges,
    menuEntryRevertSelectedRanges,
    getMenuEntryToggleInlineView(state),
    getMenuEntryShowWhitespaceDifferences(state),
  ]
}
