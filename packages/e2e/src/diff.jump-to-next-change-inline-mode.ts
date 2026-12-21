import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 1600
const changedRows = [10, 500, 1500]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedRows.includes(index) ? `changed ${index}` : `line ${index}`)).join('\n')
}

export const name = 'diff.jump-to-next-change-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 10)

  await Command.execute('DiffView.jumpToNextChange')
  await expect(insertedRows).toHaveText('changed 500')
  // Inline mode has no caret element, so the scroll position is checked through the rows around the change.
  await expect(inlineRows).toContainText('line 497')
}
