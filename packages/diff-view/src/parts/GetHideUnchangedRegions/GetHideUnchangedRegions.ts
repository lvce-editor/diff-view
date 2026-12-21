import { RendererWorker } from '@lvce-editor/rpc-registry'

const hideUnchangedRegionsSettingKey = 'diffEditor.hideUnchangedRegions.enabled'

export const getHideUnchangedRegions = async (): Promise<boolean> => {
  const value = await RendererWorker.getPreference(hideUnchangedRegionsSettingKey)
  return value === true
}
