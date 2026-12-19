import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-two-line-number-columns'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `same
before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `same
after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  // Each row has an original column (cell 2N) and a modified column (cell 2N + 1).
  const columns = Locator('.InlineDiffEditor .DiffEditorLineNumberColumn')
  await expect(columns).toHaveCount(8)

  // Context row shows both numbers, deleted row only the original, inserted row only the modified, context row both again.
  const expectedColumnTexts = ['1', '1', '2', '', '', '2', '3', '3']
  for (const [index, expectedText] of expectedColumnTexts.entries()) {
    const column = columns.nth(index)
    await expect(column).toHaveText(expectedText)
  }

  // The row keeps its type class, so the deleted and inserted rows stay colored.
  const deletedRows = Locator('.InlineDiffEditor .DiffEditorGutter .DiffEditorLineNumberDeletion')
  const insertedRows = Locator('.InlineDiffEditor .DiffEditorGutter .DiffEditorLineNumberInsertion')
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(1)
}
