import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.reloads-on-external-file-change'

// A file shown in the diff changes outside the diff view, for example when a line is appended in a terminal.
// The diff updates without reopening it or running a command.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  // side-by-side mode
  await expect(rightRows).toHaveText('alphabeta')

  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma')

  await expect(rightRows).toHaveText('alphabetagamma')
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('gamma')

  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')

  await expect(leftRows).toHaveText('alphabetagamma')
  await expect(insertedRows).toHaveCount(0)

  // inline mode
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await expect(inlineRows).toHaveText('alphabetagamma')

  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma\ndelta')

  await expect(inlineRows).toHaveText('alphabetagammadelta')
}
