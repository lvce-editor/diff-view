import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.final-newline-row-counts'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'a\nb\n')
  await FileSystem.writeFile(`${tmpDir}/after-same.txt`, 'a\nb\n')
  await FileSystem.writeFile(`${tmpDir}/after-without-newline.txt`, 'a\nb')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  // Both versions end with a newline: no changed rows.
  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after-same.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'side-by-side')
  await expect(leftRows).toContainText('b')
  await expect(deletedRows).toHaveCount(0)
  await expect(insertedRows).toHaveCount(0)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await expect(inlineRows).toContainText('b')
  await expect(inlineDeletedRows).toHaveCount(0)
  await expect(inlineInsertedRows).toHaveCount(0)

  // Removing the final newline: the empty last line of the before version is deleted.
  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after-without-newline.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'side-by-side')
  await expect(leftRows).toContainText('b')
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(0)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await expect(inlineRows).toContainText('b')
  await expect(inlineDeletedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toHaveCount(0)
}
