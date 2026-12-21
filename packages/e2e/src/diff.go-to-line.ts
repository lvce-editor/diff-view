import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.go-to-line'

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
    await FileSystem.writeFile(`${tmpDir}/before-go-to-line.txt`, getLines({}))
    await FileSystem.writeFile(`${tmpDir}/after-go-to-line.txt`, getLines({ 3: 'changed 3' }))
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-go-to-line.txt`, `${tmpDir}/after-go-to-line.txt`)

    const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const editorInput = Locator('.DiffEditorInput')
    const goToLineWidget = Locator('.DiffGoToLineWidget')
    const goToLineInput = Locator('.DiffGoToLineInput')
    const goToLineMessage = Locator('.DiffGoToLineMessage')
    const cursor = Locator('.EditorCursorRight')
    await expect(rightRows).toContainText('changed 3')

    await Command.execute('DiffView.handleClickRightSide')
    await KeyBoard.press('Control+g')

    await expect(goToLineWidget).toBeVisible()
    await expect(goToLineInput).toBeFocused()
    await expect(goToLineMessage).toContainText('Type a line number between 1 and 500 to navigate to.')

    await goToLineInput.type('250')
    await expect(goToLineMessage).toHaveText('Go to line 250.')

    await KeyBoard.press('Enter')

    await expect(goToLineWidget).toHaveCount(0)
    await expect(editorInput).toBeFocused()
    await expect(rightRows).toContainText('line 250')
    await expect(leftRows).toContainText('line 250')
    await expect(cursor).toBeVisible()

    // Typing inserts at the cursor, which proves that it is at the start of line 250.
    await editorInput.type('>')
    await expect(rightRows).toContainText('>line 250')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
