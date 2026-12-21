import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { parseSourceControlUri } from '../ParseSourceControlUri/ParseSourceControlUri.ts'

// Source control providers return the HEAD version or the staged (INDEX) version of a file.
// Staged files are compared as HEAD <-> INDEX, their unstaged changes as INDEX <-> working tree.
const supportedRefs = new Set(['HEAD', 'INDEX'])

export const readSourceControlFile = async (uri: string): Promise<string> => {
  const { file, providerId, ref } = parseSourceControlUri(uri)
  if (!providerId || !file) {
    throw new Error(`invalid source control uri: ${uri}`)
  }
  if (!supportedRefs.has(ref)) {
    throw new Error(`unsupported source control version: ${ref}`)
  }
  const content: unknown = await ExtensionManagementWorker.invoke('ExtensionHostSourceControl.getFileBefore', providerId, file, ref)
  if (typeof content !== 'string') {
    throw new TypeError(`expected source control provider ${providerId} to return a string`)
  }
  return content
}
