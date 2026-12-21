import type { Test } from '@lvce-editor/test-with-playwright'

const bom = '\u{FEFF}'

export const name = 'diff.bom-only-shows-notice'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `${bom}alpha\nbeta\ngamma\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const notice = Locator('.DiffLineEndingNotice')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const leftDeletions = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const rightInsertions = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(rightRows).toContainText('alpha')
  await expect(notice).toHaveText('Only the byte order mark differs')
  await expect(leftDeletions).toHaveCount(0)
  await expect(rightInsertions).toHaveCount(0)

  await DiffView.setDiffMode('inline')

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  const inlineDeletions = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertions = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineRows).toContainText('alpha')
  await expect(notice).toHaveText('Only the byte order mark differs')
  await expect(inlineDeletions).toHaveCount(0)
  await expect(inlineInsertions).toHaveCount(0)
}
