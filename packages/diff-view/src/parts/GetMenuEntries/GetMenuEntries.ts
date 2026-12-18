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

export const getMenuEntries = (): readonly MenuEntry[] => {
  return [menuEntryOpenFile, menuEntryCut, menuEntryCopy, menuEntryPaste, menuEntryStageSelectedRanges, menuEntryRevertSelectedRanges]
}
