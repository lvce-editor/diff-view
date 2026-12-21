import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-scrollbar-markers'

const lineCount = 2500

const getLines = (replacements: Readonly<Record<number, string>>): string => {
  return Array.from({ length: lineCount }, (_, index) => replacements[index + 1] ?? `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getLines({}))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getLines({ 1: 'needle first', 1000: 'needle in the middle', 2000: 'needle near the end' }))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const markers = Locator('.DiffScrollBar .DiffScrollBarSearchMarker')
  await expect(markers).toHaveCount(0)

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('needle')

  await expect(markers).toHaveCount(3)
  const firstMarker = Locator('.DiffScrollBarSearchMarker-0')
  const middleMarker = Locator('.DiffScrollBarSearchMarker-399')
  const lastMarker = Locator('.DiffScrollBarSearchMarker-799')
  await expect(firstMarker).toBeVisible()
  await expect(middleMarker).toBeVisible()
  await expect(lastMarker).toBeVisible()

  await KeyBoard.press('Escape')
  await expect(markers).toHaveCount(0)
}
