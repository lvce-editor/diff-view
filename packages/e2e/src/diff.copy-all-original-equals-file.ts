import type { Test, TestApi } from '@lvce-editor/test-with-playwright'

export const name = 'diff.copy-all-original-equals-file'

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

// Ctrl+A, Ctrl+C in the original side copies the file exactly: empty lines and its CRLF line endings included.
export const test: Test = async ({ ClipBoard, Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const before = `import { formatName } from './format.ts'\r\n\r\nexport interface Greeting {\r\n  name: string\r\n}\r\n\r\n\r\nexport const a = 1\r\n`
  const after = `import { formatName } from './format.ts'\n\nexport interface Greeting {\n  readonly name: string\n}\n`
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-copy-all-original.ts`, before)
  await FileSystem.writeFile(`${tmpDir}/after-copy-all-original.ts`, after)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await ClipBoard.enableMemoryClipBoard()

  await DiffView.open(`${tmpDir}/before-copy-all-original.ts`, `${tmpDir}/after-copy-all-original.ts`)

  const originalInput = Locator('.DiffEditorContentLeft .DiffEditorOriginalInput')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const leftSelections = Locator('.DiffEditorContentLeft .DiffEditorSelection')
  await expect(leftRows).toContainText('export const a = 1')

  await Command.execute('DiffView.handleClickLeftSide')
  await expect(originalInput).toBeFocused()

  await KeyBoard.press('Control+A')
  // Every line but the empty last one ends with a selected line break.
  await expect(leftSelections).toHaveCount(8)

  await KeyBoard.press('Control+C')
  await waitForClipBoardText(ClipBoard, before)
}
