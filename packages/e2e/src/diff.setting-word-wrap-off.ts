import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.setting-word-wrap-off'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLeft = `${'left wrap '.repeat(40)}LEFTEND`
  const longRight = `${'right wrap '.repeat(40)}RIGHTEND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\n${longLeft}`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // diffEditor.wordWrap 'off' keeps long lines on one row even when editor.wordWrap is 'on'.
  await Settings.update({ 'diffEditor.wordWrap': 'off', 'editor.lineHeight': 20, 'editor.wordWrap': 'on' })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    // Side by side: rows stay one line tall and scroll horizontally.
    const wrappedDiffEditor = Locator('.DiffEditorWordWrap')
    const wrappedRows = Locator('.DiffEditor .EditorRow[class*="DiffEditorRowLines-"]')
    const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
    const rightScrollBar = Locator('.DiffEditorContentRight > .DiffEditorHorizontalScrollBar')
    await expect(rightRow).toHaveText(longRight)
    await expect(wrappedDiffEditor).toHaveCount(0)
    await expect(wrappedRows).toHaveCount(0)
    await expect(rightRow).toHaveCSS('white-space', 'pre')
    await expect(rightRow).toHaveCSS('height', '20px')
    await expect(rightScrollBar).toHaveCSS('display', 'block')

    // Inline: rows stay one line tall as well.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    const inlineInsertedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: longRight })
    const inlineScrollBar = Locator('.InlineDiffEditorContent > .DiffEditorHorizontalScrollBar')
    await expect(inlineInsertedRow).toHaveText(longRight)
    await expect(wrappedDiffEditor).toHaveCount(0)
    await expect(wrappedRows).toHaveCount(0)
    await expect(inlineInsertedRow).toHaveCSS('white-space', 'pre')
    await expect(inlineInsertedRow).toHaveCSS('height', '20px')
    await expect(inlineScrollBar).toHaveCSS('display', 'block')
  } finally {
    await Settings.update({ 'diffEditor.wordWrap': undefined, 'editor.lineHeight': undefined, 'editor.wordWrap': undefined })
  }
}
