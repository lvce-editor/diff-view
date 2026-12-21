import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getProtocol } from '../GetProtocol/GetProtocol.ts'

// Inline data and untitled documents have no file to write to.
export const canWriteFile = (uri: string): boolean => {
  if (!uri || uri.startsWith('untitled://')) {
    return false
  }
  return getProtocol(uri) !== 'data'
}

// Writes through the renderer worker, which routes the uri to its file system provider, as the
// text editor does when it saves.
export const writeFile = async (uri: string, content: string): Promise<void> => {
  await RendererWorker.writeFile(uri, content)
}
