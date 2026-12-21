import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-endings-notice-hidden-identical'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const notice = Locator('.DiffLineEndingNotice')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const leftDeletions = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(rightRows).toContainText('beta')
  await expect(notice).toHaveCount(0)
  await expect(leftDeletions).toHaveCount(0)

  await DiffView.setDiffMode('inline')

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  await expect(inlineRows).toContainText('beta')
  await expect(notice).toHaveCount(0)
}
