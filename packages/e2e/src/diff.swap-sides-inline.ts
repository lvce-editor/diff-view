import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.swap-sides-inline'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows > div')
  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(deletedRows).toHaveText('old value')
  await expect(insertedRows).toHaveText('new value')

  // The toolbar button dispatches this click action.
  await Command.execute('DiffView.handleClickAction', 'swapSides')

  // The line from the former right side is now a deletion, and the former left line an insertion.
  await expect(rows).toHaveCount(4)
  const changedRow = rows.nth(1)
  await expect(changedRow).toHaveText('new value')
  await expect(deletedRows).toHaveText('new value')
  await expect(insertedRows).toHaveText('old value')

  // Swapping again restores the original view.
  await Command.execute('DiffView.handleClickAction', 'swapSides')
  await expect(deletedRows).toHaveText('old value')
  await expect(insertedRows).toHaveText('new value')
}
