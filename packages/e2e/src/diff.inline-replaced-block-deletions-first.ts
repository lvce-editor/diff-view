import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-replaced-block-deletions-first'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `shared start
old 1
old 2
old 3
old 4
old 5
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
  await expect(rows).toHaveCount(12)

  // Rows 1-5 are the deletions, rows 6-10 the insertions. They are not interleaved.
  const expectedRowTexts = ['shared start', 'old 1', 'old 2', 'old 3', 'old 4', 'old 5', 'new 1', 'new 2', 'new 3', 'new 4', 'new 5', 'shared end']
  for (const [index, expectedText] of expectedRowTexts.entries()) {
    const row = rows.nth(index)
    await expect(row).toHaveText(expectedText)
  }

  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(deletedRows).toHaveCount(5)
  await expect(insertedRows).toHaveCount(5)

  // Each row has an original column (cell 2N) and a modified column (cell 2N + 1).
  // Deleted rows carry only the original line number, inserted rows only the modified one.
  const columns = Locator('.InlineDiffEditor .DiffEditorLineNumberColumn')
  const expectedColumnTexts = new Map([
    [2, '2'],
    [3, ''],
    [10, '6'],
    [11, ''],
    [12, ''],
    [13, '2'],
    [20, ''],
    [21, '6'],
    [22, '7'],
    [23, '7'],
  ])
  for (const [index, expectedText] of expectedColumnTexts) {
    const column = columns.nth(index)
    await expect(column).toHaveText(expectedText)
  }
}
