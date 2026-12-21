import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-fast-typing-large-file'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const content = Array.from({ length: 5000 }, (_, index) => `line ${index}`).join('\n')
  await FileSystem.writeFile(`${tmpDir}/before.txt`, content)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, content)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 6, 0)

  // Each key re-diffs 5,000 lines, so later keys arrive while earlier edits are still being diffed.
  const text = ' abcdefghijklmnopqrstuvwxyz012'
  await Promise.all(Array.from(text, (char) => Command.execute('DiffView.handleBeforeInput', 'insertText', char)))

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = afterRows.nth(0)
  const secondRow = afterRows.nth(1)
  await expect(firstRow).toHaveText(`line 0${text}`)
  await expect(secondRow).toHaveText('line 1')
}
