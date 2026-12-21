import type { Test, TestApi } from '@lvce-editor/test-with-playwright'

export const name = 'diff.copy-all-modified-equals-file'

// The memory clipboard assertion reads once, while keybindings run asynchronously,
// so it is repeated through worker round trips instead of sleeping.
const maxClipBoardChecks = 100

const waitForClipBoardText = async (ClipBoard: TestApi['ClipBoard'], expected: string): Promise<void> => {
  for (let attempt = 1; ; attempt++) {
    try {
      await ClipBoard.shouldHaveText(expected)
      return
    } catch (error) {
      if (attempt >= maxClipBoardChecks) {
        throw error
      }
    }
  }
}

// Ctrl+A, Ctrl+C in the modified side copies the file exactly, empty lines included.
export const test: Test = async ({ ClipBoard, Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const before = `const greeting = 'hello'\n\nexport { greeting }\n`
  const after = `const greeting = 'hello'\n\n\nconst name = 'world'\n\nexport { greeting, name }\n`
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-copy-all-modified.ts`, before)
  await FileSystem.writeFile(`${tmpDir}/after-copy-all-modified.ts`, after)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await ClipBoard.enableMemoryClipBoard()

  await DiffView.open(`${tmpDir}/before-copy-all-modified.ts`, `${tmpDir}/after-copy-all-modified.ts`)

  const editorInput = Locator('.DiffEditorInput')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const rightSelections = Locator('.DiffEditorContentRight .DiffEditorSelection')
  await expect(rightRows).toContainText('export { greeting, name }')

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await expect(editorInput).toBeFocused()

  await KeyBoard.press('Control+A')
  // Every line but the empty last one ends with a selected line break.
  await expect(rightSelections).toHaveCount(6)

  await KeyBoard.press('Control+C')
  await waitForClipBoardText(ClipBoard, after)
}
