import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-indicator-column-plus-minus'

const minusSign = '\u{2212}'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `same
before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `same
after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const indicators = Locator('.InlineDiffEditor .DiffEditorIndicators .DiffEditorIndicator')
  const contextIndicator = indicators.nth(0)
  const deletionIndicator = indicators.nth(1)
  const insertionIndicator = indicators.nth(2)
  const sharedIndicator = indicators.nth(3)
  const deletionIndicators = Locator('.InlineDiffEditor .DiffEditorIndicatorDeletion')
  const insertionIndicators = Locator('.InlineDiffEditor .DiffEditorIndicatorInsertion')

  await expect(indicators).toHaveCount(4)
  await expect(contextIndicator).toHaveText('')
  await expect(deletionIndicator).toHaveText(minusSign)
  await expect(insertionIndicator).toHaveText('+')
  await expect(sharedIndicator).toHaveText('')
  await expect(deletionIndicators).toHaveText(minusSign)
  await expect(insertionIndicators).toHaveText('+')
}
