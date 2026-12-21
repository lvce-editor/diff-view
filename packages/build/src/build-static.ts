import { cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root } from './root.ts'

const sharedProcessPath = join(root, 'node_modules', '@lvce-editor', 'shared-process', 'index.js')

const sharedProcessUrl = pathToFileURL(sharedProcessPath).toString()

const sharedProcess = await import(sharedProcessUrl)

process.env.PATH_PREFIX = '/diff-view'
const { commitHash } = await sharedProcess.exportStatic({
  root,
  extensionPath: '',
  testPath: 'packages/e2e',
})

const rendererWorkerPath = join(root, 'dist', commitHash, 'packages', 'renderer-worker', 'dist', 'rendererWorkerMain.js')

export const getRemoteUrl = (path: string): string => {
  const url = pathToFileURL(path).toString().slice(8)
  return `/remote/${url}`
}

const content = await readFile(rendererWorkerPath, 'utf8')
const workerPath = join(root, '.tmp/dist/dist/diffViewWorkerMain.js')
const remoteUrl = getRemoteUrl(workerPath)

if (content.includes('// const diffViewWorkerUrl = ')) {
  const occurrence = `// const diffViewWorkerUrl = \`\${assetDir}/packages/diff-view/dist/diffViewWorkerMain.js\`
const diffViewWorkerUrl = \`${remoteUrl}\``
  const replacement = `const diffViewWorkerUrl = \`\${assetDir}/packages/diff-view/dist/diffViewWorkerMain.js\``
  const newContent = content.replace(occurrence, replacement)
  await writeFile(rendererWorkerPath, newContent)
}

// exportStatic copies the prebuilt diff-view worker from @lvce-editor/static-server, which is older than this
// repository's source. Replace it with the freshly bundled worker so the static site matches local e2e runs.
const staticDiffViewWorkerPath = join(root, 'dist', commitHash, 'packages', 'diff-view', 'dist', 'diffViewWorkerMain.js')
await cp(workerPath, staticDiffViewWorkerPath)

await cp(join(root, 'dist'), join(root, '.tmp', 'static'), { recursive: true })
