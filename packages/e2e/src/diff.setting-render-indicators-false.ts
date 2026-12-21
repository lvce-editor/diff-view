import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.setting-render-indicators-false'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold line\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew line\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const sideBySideIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  const inlineIndicatorColumn = Locator('.InlineDiffEditor .DiffEditorIndicators')
  const inlineIndicators = Locator('.InlineDiffEditor .DiffEditorIndicator')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  await Settings.update({ 'diffEditor.renderIndicators': false })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    // Side by side: the inserted line keeps its content and line number, but no +/- indicator is drawn.
    const insertedLineNumber = Locator('.DiffEditorContentRight .DiffEditorLineNumberInsertion')
    const sideBySideRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    await expect(insertedLineNumber).toHaveCount(1)
    await expect(sideBySideRows).toContainText('new line')
    await expect(sideBySideIndicators).toHaveCount(0)

    // Inline: the +/- indicator column is removed while the rows keep their text.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    await expect(inlineRows).toContainText('old line')
    await expect(inlineRows).toContainText('new line')
    await expect(inlineIndicatorColumn).toHaveCount(0)
    await expect(inlineIndicators).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.renderIndicators': undefined })
  }
}
