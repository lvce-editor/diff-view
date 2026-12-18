import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-indicator-plus-on-insertions'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew line\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const insertedLineNumber = Locator('.DiffEditorContentRight .DiffEditorLineNumberInsertion')
  const indicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  await expect(insertedLineNumber).toHaveCount(1)
  await expect(indicators).toHaveCount(1)
  await expect(indicators).toHaveText('+')
}
