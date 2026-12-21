import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-enter-next-match-inline-mode'

const lineCount = 2500

const getLines = (replacements: Readonly<Record<number, string>>): string => {
  return Array.from({ length: lineCount }, (_, index) => replacements[index + 1] ?? `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getLines({}))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getLines({ 1: 'needle first', 2000: 'needle near the end' }))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('needle')

  const matchCount = Locator('.DiffSearchMatchCount')
  const rows = Locator('.InlineDiffEditor .DiffEditorRows')
  const currentMatch = Locator('.InlineDiffEditor .DiffSearchMatchCurrent')
  const markers = Locator('.InlineDiffEditor .DiffScrollBarSearchMarker')
  await expect(matchCount).toHaveText('1 of 2')
  await expect(markers).toHaveCount(2)

  await KeyBoard.press('Enter')

  await expect(matchCount).toHaveText('2 of 2')
  await expect(rows).toContainText('needle near the end')
  await expect(currentMatch).toBeVisible()
  await expect(currentMatch).toHaveText('needle')

  await KeyBoard.press('Enter')
  await expect(matchCount).toHaveText('1 of 2')
  await expect(rows).toContainText('needle first')
}
