import type { Test, TestApi } from '@lvce-editor/test-with-playwright'

export const name = 'diff.copy-inline-excludes-deleted-lines'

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

// In inline mode, a selection across a change copies only the modified text: the deleted
// line shown between the rows is not part of it, and empty lines are kept.
export const test: Test = async ({ ClipBoard, Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const before = `const name = formatName(greeting.name)\n\nreturn name\n`
  const after = `const name = formatName(greeting.name.trim())\n\nreturn name\n`
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-copy-inline.ts`, before)
  await FileSystem.writeFile(`${tmpDir}/after-copy-inline.ts`, after)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await ClipBoard.enableMemoryClipBoard()

  await DiffView.open(`${tmpDir}/before-copy-inline.ts`, `${tmpDir}/after-copy-inline.ts`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const editorInput = Locator('.DiffEditorInput')
  const deletedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')
  const selections = Locator('.InlineDiffEditor .DiffEditorSelection')
  await expect(deletedRow).toHaveText('const name = formatName(greeting.name)')

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await expect(editorInput).toBeFocused()

  await KeyBoard.press('Control+Shift+End')
  // The three modified lines that end with a line break; the deleted row is not highlighted.
  await expect(selections).toHaveCount(3)

  await KeyBoard.press('Control+C')
  await waitForClipBoardText(ClipBoard, after)
}
