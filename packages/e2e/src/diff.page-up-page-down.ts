import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.page-up-page-down'

const lineCount = 500

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

const getLines = (replacements: Readonly<Record<number, string>>): string => {
  return Array.from({ length: lineCount }, (_, index) => replacements[index + 1] ?? `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  // Pin the layout width so the diff stays side by side regardless of widths left by earlier tests in the shared page.
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    const tmpDir = await FileSystem.getTmpDir()
    // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
    await FileSystem.writeFile(`${tmpDir}/before-page-up-page-down.txt`, getLines({}))
    await FileSystem.writeFile(`${tmpDir}/after-page-up-page-down.txt`, getLines({ 3: 'changed 3' }))
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-page-up-page-down.txt`, `${tmpDir}/after-page-up-page-down.txt`)

    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const editorInput = Locator('.DiffEditorInput')
    const cursor = Locator('.EditorCursorRight')
    const changedRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: 'changed 3' })
    await expect(changedRow).toHaveCount(1)

    await Command.execute('DiffView.handleClickRightSide')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 0, 0)
    await expect(editorInput).toBeFocused()

    // Three pages are further down than the first viewport shows, so the typed text is only visible when the view followed the cursor.
    await KeyBoard.press('PageDown')
    await KeyBoard.press('PageDown')
    await KeyBoard.press('PageDown')
    // The changed line 3 is scrolled out of view before anything is typed.
    await expect(changedRow).toHaveCount(0)
    await editorInput.type('X')
    await expect(rightRows).toContainText('Xline')
    await expect(cursor).toBeVisible()

    // The same number of pages up returns to the first line, keeping the column after the typed X.
    await KeyBoard.press('PageUp')
    await KeyBoard.press('PageUp')
    await KeyBoard.press('PageUp')
    await expect(changedRow).toHaveCount(1)
    await editorInput.type('Y')
    await expect(rightRows).toContainText('lYine 1')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
