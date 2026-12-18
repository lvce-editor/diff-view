import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.live-rediff-while-typing'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const afterRow = afterRows.locator('.EditorRow').nth(0)
  const insertions = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  // Identical files: no inserted rows before typing.
  await expect(insertions).toHaveCount(0)

  // Typing into the right pane must re-diff immediately, so the edited row becomes an insertion.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'gamma ')

  await expect(afterRows).toHaveText('gamma alpha')
  await expect(afterRow).toHaveClass('Insertion')
  await expect(insertions).toHaveCount(1)
}
