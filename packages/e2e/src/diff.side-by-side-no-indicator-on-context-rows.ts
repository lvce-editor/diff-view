import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-no-indicator-on-context-rows'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold line\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew line\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftLineNumbers = Locator('.DiffEditorContentLeft .DiffEditorLineNumber')
  const rightLineNumbers = Locator('.DiffEditorContentRight .DiffEditorLineNumber')
  const firstLeftLineNumber = leftLineNumbers.nth(0)
  const thirdLeftLineNumber = leftLineNumbers.nth(2)
  const firstRightLineNumber = rightLineNumbers.nth(0)
  const thirdRightLineNumber = rightLineNumbers.nth(2)
  const leftIndicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  const rightIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')

  // Context rows keep their plain line number text, with no indicator text.
  await expect(firstLeftLineNumber).toHaveText('1')
  await expect(thirdLeftLineNumber).toHaveText('3')
  await expect(firstRightLineNumber).toHaveText('1')
  await expect(thirdRightLineNumber).toHaveText('3')

  // Only the changed rows (one deletion on the left, one insertion on the right) have an indicator.
  await expect(leftIndicators).toHaveCount(1)
  await expect(rightIndicators).toHaveCount(1)
}
