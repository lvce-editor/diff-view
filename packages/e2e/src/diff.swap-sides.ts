import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.swap-sides'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const swapButton = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorSwapSides')
  await expect(swapButton).toHaveAttribute('title', 'Swap Sides')

  const leftDeletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const rightInsertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(leftDeletedRows).toHaveText('old value')
  await expect(rightInsertedRows).toHaveText('new value')

  // The toolbar button dispatches this click action.
  await Command.execute('DiffView.handleClickAction', 'swapSides')

  // The former right side is now on the left, so its line is a deletion there.
  await expect(leftDeletedRows).toHaveText('new value')
  await expect(rightInsertedRows).toHaveText('old value')

  // Swapping again restores the original view.
  await Command.execute('DiffView.handleClickAction', 'swapSides')
  await expect(leftDeletedRows).toHaveText('old value')
  await expect(rightInsertedRows).toHaveText('new value')
}
