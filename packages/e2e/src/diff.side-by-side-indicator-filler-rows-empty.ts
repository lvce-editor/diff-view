import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-indicator-filler-rows-empty'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew one\nnew two\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The two inserted rows on the right get a plus indicator; the filler placeholder rows on the left get none.
  const rightIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  const firstRightIndicator = rightIndicators.nth(0)
  const secondRightIndicator = rightIndicators.nth(1)
  const leftFillerBlocks = Locator('.DiffEditorContentLeft .DiffEditorLineNumberEmpty')
  const leftIndicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  await expect(rightIndicators).toHaveCount(2)
  await expect(firstRightIndicator).toHaveText('+')
  await expect(secondRightIndicator).toHaveText('+')
  await expect(leftFillerBlocks).toHaveCount(1)
  await expect(leftIndicators).toHaveCount(0)
}
