import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-middle-line-deletion'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold middle\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(deletedRows).toHaveCount(1)
  await expect(deletedRows).toHaveText('old middle')
}
