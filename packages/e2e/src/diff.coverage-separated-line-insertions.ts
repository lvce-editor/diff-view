import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-separated-line-insertions'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'added first\none\ntwo\nadded second\nthree')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const secondInsertedRow = insertedRows.nth(1)
  await expect(insertedRows).toHaveCount(2)
  const firstInsertedRow = insertedRows.nth(0)
  await expect(firstInsertedRow).toHaveText('added first')
  await expect(secondInsertedRow).toHaveText('added second')
}
