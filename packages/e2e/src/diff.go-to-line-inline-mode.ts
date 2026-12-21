import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.go-to-line-inline-mode'

const lineCount = 500

const getLines = (replacements: Readonly<Record<number, string>>): string => {
  return Array.from({ length: lineCount }, (_, index) => replacements[index + 1] ?? `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getLines({}))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getLines({ 3: 'changed 3' }))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  const goToLineWidget = Locator('.DiffGoToLineWidget')
  const goToLineInput = Locator('.DiffGoToLineInput')
  await expect(inlineRows).toContainText('changed 3')

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+g')

  await expect(goToLineInput).toBeFocused()
  await goToLineInput.type('250')
  await KeyBoard.press('Enter')

  await expect(goToLineWidget).toHaveCount(0)
  // Inline mode has no caret element, so the line is checked through the revealed rows.
  await expect(inlineRows).toContainText('line 250')
}
