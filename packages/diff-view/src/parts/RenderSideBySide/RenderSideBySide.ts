import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffMode } from '../DiffViewState/DiffViewState.ts'

// Same setting as VS Code's diff editor: true (the default) opens diffs side by side, false opens them inline.
const renderSideBySideSettingKey = 'diffEditor.renderSideBySide'

export const getRenderSideBySide = async (): Promise<boolean> => {
  const value = await RendererWorker.getPreference(renderSideBySideSettingKey)
  return value !== false
}

// Like VS Code's "Toggle Inline View", an explicit toggle updates the setting so the next diff opens in the same mode.
export const saveRenderSideBySide = async (diffMode: DiffMode): Promise<void> => {
  try {
    await RendererWorker.invoke('Preferences.update', {
      [renderSideBySideSettingKey]: diffMode === 'side-by-side',
    })
  } catch {
    // The open diff still switches; only remembering the choice for the next diff failed.
  }
}
