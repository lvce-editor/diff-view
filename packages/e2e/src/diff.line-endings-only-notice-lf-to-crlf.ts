import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-endings-only-notice-lf-to-crlf'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const notice = Locator('.DiffLineEndingNotice')
  const leftDeletions = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const rightInsertions = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(notice).toHaveText('Only line endings differ (LF → CRLF)')
  await expect(leftDeletions).toHaveCount(0)
  await expect(rightInsertions).toHaveCount(0)

  await DiffView.setDiffMode('inline')

  const inlineDeletions = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertions = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(notice).toHaveText('Only line endings differ (LF → CRLF)')
  await expect(inlineDeletions).toHaveCount(0)
  await expect(inlineInsertions).toHaveCount(0)
}
