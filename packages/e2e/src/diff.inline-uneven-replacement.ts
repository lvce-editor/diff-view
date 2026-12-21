import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-uneven-replacement'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `shared start
old 1
old 2
old 3
shared end`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `shared start
new 1
new 2
new 3
new 4
new 5
shared end`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows > div')
  await expect(rows).toHaveCount(10)

  // Three deleted rows (1-3) come before the five inserted rows (4-8).
  const expectedRowTexts = ['shared start', 'old 1', 'old 2', 'old 3', 'new 1', 'new 2', 'new 3', 'new 4', 'new 5', 'shared end']
  for (const [index, expectedText] of expectedRowTexts.entries()) {
    const row = rows.nth(index)
    await expect(row).toHaveText(expectedText)
  }

  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(deletedRows).toHaveCount(3)
  await expect(insertedRows).toHaveCount(5)

  // The final context row is line 5 on the original side and line 7 on the modified side.
  const columns = Locator('.InlineDiffEditor .DiffEditorLineNumberColumn')
  const originalNumber = columns.nth(18)
  const modifiedNumber = columns.nth(19)
  await expect(originalNumber).toHaveText('5')
  await expect(modifiedNumber).toHaveText('7')
}
