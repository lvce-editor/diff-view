import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-separated-line-deletions'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'removed first\none\ntwo\nremoved second\nthree')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\ntwo\nthree')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const secondDeletedRow = deletedRows.nth(1)
  await expect(deletedRows).toHaveCount(2)
  const firstDeletedRow = deletedRows.nth(0)
  await expect(firstDeletedRow).toHaveText('removed first')
  await expect(secondDeletedRow).toHaveText('removed second')
}
