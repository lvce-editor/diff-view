import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.ctrl-end-inline-mode'

const lineCount = 500

const getLines = (replacements: Readonly<Record<number, string>>): string => {
  return Array.from({ length: lineCount }, (_, index) => replacements[index + 1] ?? `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
  await FileSystem.writeFile(`${tmpDir}/before-ctrl-end-inline-mode.txt`, getLines({}))
  await FileSystem.writeFile(`${tmpDir}/after-ctrl-end-inline-mode.txt`, getLines({ 3: 'changed 3' }))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-ctrl-end-inline-mode.txt`, `${tmpDir}/after-ctrl-end-inline-mode.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  await expect(inlineRows).toContainText('changed 3')

  await Command.execute('DiffView.handleClickRightSide')

  // Inline mode has no caret element, so the position is checked through the revealed rows.
  await KeyBoard.press('Control+End')
  await expect(inlineRows).toContainText('line 500')

  await KeyBoard.press('Control+Home')
  await expect(inlineRows).toContainText('changed 3')

  // Every page is more than 20 rows tall, so 25 pages reach the end of the 500 lines.
  for (let i = 0; i < 25; i++) {
    await KeyBoard.press('PageDown')
  }
  await expect(inlineRows).toContainText('line 500')
}
