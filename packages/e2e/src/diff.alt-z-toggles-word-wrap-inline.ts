import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.alt-z-toggles-word-wrap-inline'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const beforeLine = `${'alt z inline before '.repeat(40)}BEFOREEND`
  const afterLine = `${'alt z inline after '.repeat(40)}AFTEREND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, beforeLine)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, afterLine)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // diffEditor.wordWrap stays at its default ('off'), so the long rows start unwrapped.
  await Settings.update({ 'editor.lineHeight': 20 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    await Command.execute('DiffView.handleClickRightSide')

    const inlineEditor = Locator('.InlineDiffEditor')
    const insertedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: afterLine })
    const wrappedRows = Locator('.InlineDiffEditor .EditorRow[class*="DiffEditorRowLines-"]')
    const scrollBar = Locator('.InlineDiffEditorContent > .DiffEditorHorizontalScrollBar')

    await expect(insertedRow).toHaveCSS('white-space', 'pre')
    await expect(insertedRow).toHaveCSS('height', '20px')

    // Alt+Z wraps both the deleted and inserted rows in inline mode.
    await KeyBoard.press('Alt+z')

    await expect(inlineEditor).toHaveClass('DiffEditorWordWrap')
    await expect(insertedRow).toHaveCSS('white-space', 'break-spaces')
    await expect(wrappedRows).toHaveCount(2)
    await expect(scrollBar).toHaveCSS('display', 'none')

    // Alt+Z again unwraps them.
    await KeyBoard.press('Alt+z')

    await expect(insertedRow).toHaveCSS('white-space', 'pre')
    await expect(insertedRow).toHaveCSS('height', '20px')
    await expect(wrappedRows).toHaveCount(0)
    await expect(scrollBar).toHaveCSS('display', 'block')
  } finally {
    await Settings.update({ 'editor.lineHeight': undefined })
  }
}
