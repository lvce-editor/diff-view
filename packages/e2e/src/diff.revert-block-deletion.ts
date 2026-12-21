import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-block-deletion'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nremoved line\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const revertButtons = Locator('.DiffEditorContentRight .DiffEditorRevertBlock')
  // The deleted line leaves a placeholder row on the modified side, which carries the action.
  await expect(revertButtons).toHaveCount(1)
  await Command.execute('DiffView.handleClickAction', 'revertBlock:0')

  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(3)
  const row0 = rows.nth(0)
  await expect(row0).toHaveText('shared one')
  const row1 = rows.nth(1)
  await expect(row1).toHaveText('removed line')
  const row2 = rows.nth(2)
  await expect(row2).toHaveText('shared two')
}
