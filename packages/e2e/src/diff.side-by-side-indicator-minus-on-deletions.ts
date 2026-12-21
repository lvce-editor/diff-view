import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-indicator-minus-on-deletions'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold line\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedLineNumber = Locator('.DiffEditorContentLeft .DiffEditorLineNumberDeletion')
  const indicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  await expect(deletedLineNumber).toHaveCount(1)
  await expect(indicators).toHaveCount(1)
  await expect(indicators).toHaveText('−')
}
