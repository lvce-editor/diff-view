import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-two-replaced-blocks'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `shared start
old 1
old 2
shared middle
removed 1
shared end`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `shared start
new 1
new 2
shared middle
added 1
shared end`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows > div')
  await expect(rows).toHaveCount(9)

  // First hunk: both deletions, then both insertions. The unchanged row between the hunks stays in place.
  // Second hunk: a single deletion, then a single insertion.
  const expectedRowTexts = ['shared start', 'old 1', 'old 2', 'new 1', 'new 2', 'shared middle', 'removed 1', 'added 1', 'shared end']
  for (const [index, expectedText] of expectedRowTexts.entries()) {
    const row = rows.nth(index)
    await expect(row).toHaveText(expectedText)
  }

  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(deletedRows).toHaveCount(3)
  await expect(insertedRows).toHaveCount(3)
}
