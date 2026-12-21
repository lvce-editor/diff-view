import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.alt-z-toggles-word-wrap'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longRight = `${'alt z right wrap '.repeat(40)}RIGHTEND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'first')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // diffEditor.wordWrap stays at its default ('off'), so the long row starts unwrapped.
  await Settings.update({ 'editor.lineHeight': 20 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    await Command.execute('DiffView.handleClickRightSide')

    const diffEditor = Locator('.DiffEditor')
    const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
    const rightWrappedRows = Locator('.DiffEditorContentRight .EditorRow[class*="DiffEditorRowLines-"]')
    const rightScrollBar = Locator('.DiffEditorContentRight > .DiffEditorHorizontalScrollBar')

    await expect(rightRow).toHaveCSS('white-space', 'pre')
    await expect(rightRow).toHaveCSS('height', '20px')

    // Alt+Z wraps the long row. The waits below are positive states, so each press is confirmed before the next step.
    await KeyBoard.press('Alt+z')

    await expect(diffEditor).toHaveClass('DiffEditorWordWrap')
    await expect(rightRow).toHaveCSS('white-space', 'break-spaces')
    await expect(rightWrappedRows).toHaveCount(1)
    await expect(rightScrollBar).toHaveCSS('display', 'none')

    // Alt+Z again unwraps it: the row is back to one line tall and the horizontal scroll bar returns.
    await KeyBoard.press('Alt+z')

    await expect(rightRow).toHaveCSS('white-space', 'pre')
    await expect(rightRow).toHaveCSS('height', '20px')
    await expect(rightWrappedRows).toHaveCount(0)
    await expect(rightScrollBar).toHaveCSS('display', 'block')
  } finally {
    await Settings.update({ 'editor.lineHeight': undefined })
  }
}
