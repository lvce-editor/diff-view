import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-fast-typing-keeps-all-characters'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'first line\nlast line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'first line\n\nlast line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)

  // Send every key without waiting for the previous edit, so later keys arrive while earlier re-diffs are still running.
  const text = 'export const added = 42'
  await Promise.all(Array.from(text, (char) => Command.execute('DiffView.handleBeforeInput', 'insertText', char)))

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = afterRows.nth(0)
  const secondRow = afterRows.nth(1)
  const thirdRow = afterRows.nth(2)
  await expect(afterRows).toHaveCount(3)
  await expect(firstRow).toHaveText('first line')
  await expect(secondRow).toHaveText(text)
  await expect(thirdRow).toHaveText('last line')
  const input = Locator('.DiffEditorInput')
  await expect(input).toHaveValue(text)
}
