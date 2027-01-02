import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.source-control-index-version'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/mock-source-control-provider'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/file.txt`, 'working tree version')
  await Workspace.setUri(tmpDir)
  // A staged file compares its HEAD version with its staged (INDEX) version, like VS Code.
  const getUri = (ref: string): string => {
    const query = new URLSearchParams({ file: 'src/file.txt', group: 'index', provider: 'test-source-control', ref, root: tmpDir })
    return `scm://?${query}`
  }

  await Main.openUri(`diff://${getUri('HEAD')}<->${getUri('INDEX')}`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(leftRows).toHaveText('head version of src/file.txt')
  await expect(rightRows).toHaveText('index version of src/file.txt')
}
