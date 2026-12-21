import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.setting-word-wrap-on'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLeft = `${'left wrap '.repeat(40)}LEFTEND`
  const longRight = `${'right wrap '.repeat(40)}RIGHTEND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\n${longLeft}`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // diffEditor.wordWrap 'on' wraps even when editor.wordWrap is 'off'.
  await Settings.update({ 'diffEditor.wordWrap': 'on', 'editor.wordWrap': 'off' })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    // Side by side: the long rows wrap, grow taller than one line and keep their line numbers aligned.
    const diffEditor = Locator('.DiffEditor')
    const leftRow = Locator('.DiffEditorContentLeft .EditorRow', { hasText: longLeft })
    const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
    // Wrapped rows, and the line numbers next to them, get a height class for their visual line count.
    const leftWrappedRows = Locator('.DiffEditorContentLeft .EditorRow[class*="DiffEditorRowLines-"]')
    const rightWrappedRows = Locator('.DiffEditorContentRight .EditorRow[class*="DiffEditorRowLines-"]')
    const rightWrappedLineNumbers = Locator('.DiffEditorContentRight .DiffEditorLineNumberInsertion[class*="DiffEditorRowLines-"]')
    const rightScrollBar = Locator('.DiffEditorContentRight > .DiffEditorHorizontalScrollBar')
    await expect(diffEditor).toHaveClass('DiffEditorWordWrap')
    await expect(rightRow).toHaveText(longRight)
    await expect(rightRow).toHaveCSS('white-space', 'break-spaces')
    await expect(leftRow).toHaveCSS('white-space', 'break-spaces')
    await expect(rightWrappedRows).toHaveCount(1)
    await expect(leftWrappedRows).toHaveCount(1)
    await expect(rightWrappedLineNumbers).toHaveCount(1)
    await expect(rightScrollBar).toHaveCSS('display', 'none')

    // Inline: deleted and inserted rows wrap as well.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    const inlineDeletedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: longLeft })
    const inlineInsertedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: longRight })
    const inlineScrollBar = Locator('.InlineDiffEditorContent > .DiffEditorHorizontalScrollBar')
    const inlineWrappedRows = Locator('.InlineDiffEditor .EditorRow[class*="DiffEditorRowLines-"]')
    const inlineWrappedIndicators = Locator('.InlineDiffEditor .DiffEditorIndicator[class*="DiffEditorRowLines-"]')
    await expect(inlineDeletedRow).toHaveCSS('white-space', 'break-spaces')
    await expect(inlineInsertedRow).toHaveText(longRight)
    await expect(inlineInsertedRow).toHaveCSS('white-space', 'break-spaces')
    await expect(inlineWrappedRows).toHaveCount(2)
    await expect(inlineWrappedIndicators).toHaveCount(2)
    await expect(inlineScrollBar).toHaveCSS('display', 'none')
  } finally {
    await Settings.update({ 'diffEditor.wordWrap': undefined, 'editor.wordWrap': undefined })
  }
}
