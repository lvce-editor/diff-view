import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const root = join(__dirname, '..', '..', '..')

export const getRemoteUrl = (path) => {
  const url = pathToFileURL(path).toString().slice(8)
  return `/remote/${url}`
}

const nodeModulesPath = join(root, 'node_modules')

const diffViewWorkerPath = join(root, '.tmp', 'dist', 'dist', 'diffViewWorkerMain.js')

const serverStaticPath = join(nodeModulesPath, '@lvce-editor', 'static-server', 'static')

const RE_COMMIT_HASH = /^[a-z\d]+$/
const isCommitHash = (dirent) => {
  return dirent.length === 7 && dirent.match(RE_COMMIT_HASH)
}

const dirents = await readdir(serverStaticPath)
const commitHash = dirents.find(isCommitHash) || ''
const rendererWorkerMainPath = join(serverStaticPath, commitHash, 'packages', 'renderer-worker', 'dist', 'rendererWorkerMain.js')

const replace = async (path, occurrence, replacement) => {
  const content = await readFile(path, 'utf8')
  if (content.includes(replacement)) {
    return
  }
  if (!content.includes(occurrence)) {
    throw new Error(`Could not find expected diff view worker URL in ${path}`)
  }
  await writeFile(path, content.replace(occurrence, replacement))
}

const remoteUrl = getRemoteUrl(diffViewWorkerPath)
await replace(
  rendererWorkerMainPath,
  '`${assetDir}/packages/renderer-worker/node_modules/@lvce-editor/diff-view/dist/diffViewWorkerMain.js`',
  `\`${remoteUrl}\``,
)
await replace(
  join(serverStaticPath, 'index.html'),
  `"develop.diffViewWorkerPath": "/${commitHash}/packages/diff-view/dist/diffViewWorkerMain.js"`,
  `"develop.diffViewWorkerPath": "${remoteUrl}"`,
)
