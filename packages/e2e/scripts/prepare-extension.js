import { mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

// Fixture extensions import @lvce-editor/api, so each one is bundled into its .tmp directory.
const fixtureExtensions = ['blob-file-system', 'mock-source-control', 'mock-source-control-provider']

for (const fixtureExtension of fixtureExtensions) {
  const extensionDirectory = join(packageRoot, 'fixtures', fixtureExtension)
  const temporaryDirectory = join(extensionDirectory, '.tmp')
  await rm(temporaryDirectory, { force: true, recursive: true })
  await mkdir(temporaryDirectory, { recursive: true })
  await build({
    bundle: true,
    entryPoints: [join(extensionDirectory, 'main.js')],
    external: ['electron', 'node:*'],
    format: 'esm',
    outfile: join(temporaryDirectory, 'main.js'),
    platform: 'browser',
  })
}
