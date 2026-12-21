import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 1600
const changedRows = [10, 500, 1500]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedRows.includes(index) ? `changed ${index}` : `line ${index}`)).join('\n')
}

export const name = 'diff.keybinding-shift-alt-f5-previous-change'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const cursor = Locator('.EditorCursorRight')
  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  // side-by-side mode
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 10)
  await KeyBoard.press('Shift+Alt+F5')
  await expect(rightRows).toContainText('changed 1500')
  await expect(cursor).toHaveCSS('top', '60px')

  // inline mode
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 10)
  await KeyBoard.press('Shift+Alt+F5')
  await expect(insertedRows).toHaveText('changed 1500')
  // Inline mode has no caret element, so the scroll position is checked through the rows around the change.
  await expect(inlineRows).toContainText('line 1497')
}
