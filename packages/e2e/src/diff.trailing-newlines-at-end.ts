import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.trailing-newlines-at-end'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const afterContent = 'abc' + '\n'.repeat(100)
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, 'abc')
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, afterContent)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(contentLeft).toHaveText('abc')
  await expect(contentRight).toHaveText('abc')
  // TODO verify number of rows somehow
}
