import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.source-control-head-version'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/mock-source-control-provider'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/file.txt`, 'working tree version')
  await Workspace.setUri(tmpDir)
  // Source control opens diffs with a uri that names the HEAD version instead of embedding its content.
  const query = new URLSearchParams({ file: 'src/file.txt', group: 'working-tree', provider: 'test-source-control', ref: 'HEAD', root: tmpDir })

  await Main.openUri(`diff://scm://?${query}<->${tmpDir}/src/file.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(leftRows).toHaveText('head version of src/file.txt')
  await expect(rightRows).toHaveText('working tree version')
}
