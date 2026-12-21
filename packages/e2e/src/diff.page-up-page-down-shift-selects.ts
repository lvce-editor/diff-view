import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.page-up-page-down-shift-selects'

const lineCount = 100

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

const getLines = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  // Pin the layout width so the diff stays side by side regardless of widths left by earlier tests in the shared page.
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    const tmpDir = await FileSystem.getTmpDir()
    // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
    await FileSystem.writeFile(`${tmpDir}/before-page-up-page-down-shift-selects.txt`, getLines())
    await FileSystem.writeFile(`${tmpDir}/after-page-up-page-down-shift-selects.txt`, getLines())
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-page-up-page-down-shift-selects.txt`, `${tmpDir}/after-page-up-page-down-shift-selects.txt`)

    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const editorInput = Locator('.DiffEditorInput')
    const firstSelection = Locator('.DiffEditorContentRight .DiffEditorSelection-0')
    const typedRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: 'liY' })
    await expect(rightRows).toContainText('line 1')

    await Command.execute('DiffView.handleClickRightSide')
    // Line 6, after "li". A page up from there passes the first line, so the selection ends at its start.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 2, 5)
    await expect(editorInput).toBeFocused()

    await KeyBoard.press('Shift+PageUp')
    await expect(firstSelection).toBeVisible()

    // Typing replaces the selection from the start of line 1 to "li|ne 6".
    await editorInput.type('X')
    await expect(rightRows).toContainText('Xne 6')

    // "line 96" is now the 91st of 95 lines; place the cursor after its "li". A page down from there passes the last line, so the selection ends at its end.
    await KeyBoard.press('Control+End')
    await expect(rightRows).toContainText('line 100')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 2, 90)

    await KeyBoard.press('Shift+PageDown')
    await expect(firstSelection).toBeVisible()

    // Typing replaces "ne 96" up to the end of "line 100", so the row ends right after the typed text.
    await editorInput.type('Y')
    await expect(typedRow).toHaveText('liY')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
