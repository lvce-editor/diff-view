import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getProtocol } from '../GetProtocol/GetProtocol.ts'

// Inline data, untitled documents and source control versions (for example the staged
// version of a file) have no file to write to.
export const canWriteFile = (uri: string): boolean => {
  if (!uri || uri.startsWith('untitled://')) {
    return false
  }
  const protocol = getProtocol(uri)
  return protocol !== 'data' && protocol !== 'scm'
}

// Writes through the renderer worker, which routes the uri to its file system provider, as the
// text editor does when it saves.
export const writeFile = async (uri: string, content: string): Promise<void> => {
  await RendererWorker.writeFile(uri, content)
}
