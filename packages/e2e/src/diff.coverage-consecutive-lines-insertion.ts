import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-consecutive-lines-insertion'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'start\nend')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'start\nadded one\nadded two\nend')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const secondInsertedRow = insertedRows.nth(1)
  await expect(insertedRows).toHaveCount(2)
  const firstInsertedRow = insertedRows.nth(0)
  await expect(firstInsertedRow).toHaveText('added one')
  await expect(secondInsertedRow).toHaveText('added two')
}
