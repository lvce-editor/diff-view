import { RendererWorker } from '@lvce-editor/rpc-registry'

const diffEditorWordWrapSettingKey = 'diffEditor.wordWrap'
const editorWordWrapSettingKey = 'editor.wordWrap'

// 'on' wraps and 'off' never wraps. 'inherit', an unset value or an unknown value follows editor.wordWrap:
// any wrap mode other than 'off' (for example 'on' or 'wordWrapColumn') wraps, as in the VS Code diff editor.
export const getDiffEditorWordWrap = async (): Promise<boolean> => {
  const [diffEditorWordWrap, editorWordWrap] = await Promise.all([
    RendererWorker.getPreference(diffEditorWordWrapSettingKey),
    RendererWorker.getPreference(editorWordWrapSettingKey),
  ])
  if (diffEditorWordWrap === 'on') {
    return true
  }
  if (diffEditorWordWrap === 'off') {
    return false
  }
  return typeof editorWordWrap === 'string' && editorWordWrap !== '' && editorWordWrap !== 'off'
}
