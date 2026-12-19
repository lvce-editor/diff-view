import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 1600

const getContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

export const name = 'diff.jump-to-next-change-no-changes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const cursor = Locator('.EditorCursorRight')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 2, 1)
  await expect(cursor).toHaveCSS('top', '20px')

  await Command.execute('DiffView.jumpToNextChange')
  // Identical files have no change to reveal, so the cursor and the rows stay where they were.
  await expect(cursor).toHaveCSS('top', '20px')
  await expect(rightRows).toContainText('line 1')
}
