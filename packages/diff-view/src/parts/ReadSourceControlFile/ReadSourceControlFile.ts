import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { parseSourceControlUri } from '../ParseSourceControlUri/ParseSourceControlUri.ts'

// Source control providers can only return the HEAD version of a file.
const headRef = 'HEAD'

export const readSourceControlFile = async (uri: string): Promise<string> => {
  const { file, providerId, ref } = parseSourceControlUri(uri)
  if (!providerId || !file) {
    throw new Error(`invalid source control uri: ${uri}`)
  }
  if (ref !== headRef) {
    throw new Error(`unsupported source control version: ${ref}`)
  }
  const content: unknown = await ExtensionManagementWorker.invoke('ExtensionHostSourceControl.getFileBefore', providerId, file)
  if (typeof content !== 'string') {
    throw new TypeError(`expected source control provider ${providerId} to return a string`)
  }
  return content
}
