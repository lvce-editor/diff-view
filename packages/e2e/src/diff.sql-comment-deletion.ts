import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.sql-comment-deletion'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.sql`,
    `-- This is a test sql file
-- This is an sql comment

CREATE TABLE users (
id BIGSERIAL PRIMARY KEY,`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.sql`,
    `-- This is a test sql file

CREATE TABLE users (
id BIGSERIAL PRIMARY KEY,`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.sql`, `${tmpDir}/after.sql`)

  const beforeRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  await expect(beforeRows).toContainText('-- This is an sql comment')
  await expect(afterRows).toContainText('CREATE TABLE users')
  await expect(deletedRows).toHaveCount(1)
  const firstDeletedRow = deletedRows.nth(0)
  await expect(firstDeletedRow).toHaveText('-- This is an sql comment')
  await expect(insertedRows).toHaveCount(0)
}
