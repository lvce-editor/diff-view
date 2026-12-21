import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 1600
const changedRows = [10, 500, 1500]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedRows.includes(index) ? `changed ${index}` : `line ${index}`)).join('\n')
}

export const name = 'diff.jump-to-previous-change'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const cursor = Locator('.EditorCursorRight')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1500)

  await Command.execute('DiffView.jumpToPreviousChange')
  await expect(rightRows).toContainText('changed 500')
  await expect(rightRows).toContainText('line 497')
  await expect(cursor).toHaveCSS('top', '60px')
}
