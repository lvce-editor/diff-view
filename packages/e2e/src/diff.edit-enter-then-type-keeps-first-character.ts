import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-enter-then-type-keeps-first-character'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await Command.execute('DiffView.moveCursorToEndOfLine')

  // Enter and the following keys arrive before the re-diff for Enter has finished.
  await Promise.all([
    Command.execute('DiffView.insertLineBreak'),
    Command.execute('DiffView.handleBeforeInput', 'insertText', 'a'),
    Command.execute('DiffView.handleBeforeInput', 'insertText', 'b'),
    Command.execute('DiffView.handleBeforeInput', 'insertText', 'c'),
  ])

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = afterRows.nth(0)
  const secondRow = afterRows.nth(1)
  const thirdRow = afterRows.nth(2)
  await expect(afterRows).toHaveCount(3)
  await expect(firstRow).toHaveText('alpha')
  await expect(secondRow).toHaveText('abc')
  await expect(secondRow).toHaveClass('Insertion')
  await expect(thirdRow).toHaveText('beta')
}
