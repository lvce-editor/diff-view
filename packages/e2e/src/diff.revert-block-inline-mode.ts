import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-block-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await DiffView.setDiffMode('inline')

  const revertButtons = Locator('.InlineDiffEditor .DiffEditorRevertBlock')
  // A replaced block has one deleted and one inserted row, and each row carries the action.
  await expect(revertButtons).toHaveCount(2)
  await Command.execute('DiffView.handleClickAction', 'revertBlock:0')

  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const deletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const allRows = Locator('.InlineDiffEditor .EditorRow')
  await expect(insertedRows).toHaveCount(0)
  await expect(deletedRows).toHaveCount(0)
  await expect(allRows).toHaveCount(3)
}
