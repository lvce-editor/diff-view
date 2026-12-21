import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.ctrl-end-goes-to-last-line'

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
    await FileSystem.writeFile(`${tmpDir}/before-ctrl-end-goes-to-last-line.txt`, getLines({}))
    await FileSystem.writeFile(`${tmpDir}/after-ctrl-end-goes-to-last-line.txt`, getLines({ 3: 'changed 3' }))
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-ctrl-end-goes-to-last-line.txt`, `${tmpDir}/after-ctrl-end-goes-to-last-line.txt`)

    const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const editorInput = Locator('.DiffEditorInput')
    const cursor = Locator('.EditorCursorRight')
    await expect(rightRows).toContainText('changed 3')

    await Command.execute('DiffView.handleClickRightSide')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 0, 0)
    await expect(editorInput).toBeFocused()

    await KeyBoard.press('Control+End')

    // Both panes scroll to the end of the document.
    await expect(rightRows).toContainText('line 500')
    await expect(leftRows).toContainText('line 500')
    await expect(cursor).toBeVisible()

    // Typing inserts at the cursor, which proves that it is at the end of the last line.
    await editorInput.type('>')
    await expect(rightRows).toContainText('line 500>')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
