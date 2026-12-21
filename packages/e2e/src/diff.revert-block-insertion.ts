import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-block-insertion'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\ninserted line\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const revertButtons = Locator('.DiffEditorContentRight .DiffEditorRevertBlock')
  // The inserted line is the only changed row, so it has one revert action.
  await expect(revertButtons).toHaveCount(1)
  // The button dispatches this action with its hunk index; the single hunk is index 0.
  await Command.execute('DiffView.handleClickAction', 'revertBlock:0')

  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(2)
  const row0 = rows.nth(0)
  await expect(row0).toHaveText('shared one')
  const row1 = rows.nth(1)
  await expect(row1).toHaveText('shared two')
}
