import { RendererWorker } from '@lvce-editor/rpc-registry'

const renderIndicatorsSettingKey = 'diffEditor.renderIndicators'

// Indicators are shown unless the setting is explicitly false, which keeps the default rendering.
export const getRenderIndicators = async (): Promise<boolean> => {
  const value = await RendererWorker.getPreference(renderIndicatorsSettingKey)
  return value !== false
}
