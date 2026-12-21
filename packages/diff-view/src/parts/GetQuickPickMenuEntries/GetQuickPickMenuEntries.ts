import type { QuickPickMenuEntry } from '../QuickPickMenuEntry/QuickPickMenuEntry.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'

// Command palette entries for the diff view, named like VS Code's diff editor commands. The renderer worker
// registers them once a diff view is loaded; each command acts on the active diff view.
export const getQuickPickMenuEntries = (): readonly QuickPickMenuEntry[] => {
  return [
    {
      id: 'DiffView.toggleDiffMode',
      label: DiffStrings.commandToggleInlineView(),
    },
    {
      id: 'DiffView.toggleCollapseUnchangedRegions',
      label: DiffStrings.commandToggleCollapseUnchangedRegions(),
    },
    {
      id: 'DiffView.jumpToNextChange',
      label: DiffStrings.commandGoToNextChange(),
    },
    {
      id: 'DiffView.jumpToPreviousChange',
      label: DiffStrings.commandGoToPreviousChange(),
    },
    {
      id: 'DiffView.swapSides',
      label: DiffStrings.commandSwapSides(),
    },
    {
      id: 'DiffView.toggleWhitespace',
      label: DiffStrings.commandToggleWhitespaceDifferences(),
    },
    {
      id: 'DiffView.accessibleDiffViewerNext',
      label: DiffStrings.commandAccessibleDiffViewerNext(),
    },
    {
      id: 'DiffView.accessibleDiffViewerPrevious',
      label: DiffStrings.commandAccessibleDiffViewerPrevious(),
    },
  ]
}
