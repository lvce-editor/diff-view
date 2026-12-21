import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-endings-lf-to-crlf-no-changes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .EditorRow')
  const rightRows = Locator('.DiffEditorContentRight .EditorRow')
  const changedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion, .DiffEditorContentRight .EditorRow.Insertion')
  const leftSecondRow = leftRows.nth(1)
  const rightSecondRow = rightRows.nth(1)
  await expect(leftRows).toHaveCount(4)
  await expect(rightRows).toHaveCount(4)
  await expect(changedRows).toHaveCount(0)
  // An exact match fails if a row keeps a trailing \r.
  await expect(leftSecondRow).toHaveText('beta')
  await expect(rightSecondRow).toHaveText('beta')

  await DiffView.setDiffMode('inline')

  const inlineRows = Locator('.InlineDiffEditor .EditorRow')
  const inlineChangedRows = Locator('.InlineDiffEditor .EditorRow.Insertion, .InlineDiffEditor .EditorRow.Deletion')
  const inlineSecondRow = inlineRows.nth(1)
  await expect(inlineRows).toHaveCount(4)
  await expect(inlineChangedRows).toHaveCount(0)
  await expect(inlineSecondRow).toHaveText('beta')
}
