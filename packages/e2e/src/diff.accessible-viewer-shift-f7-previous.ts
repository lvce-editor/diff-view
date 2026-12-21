import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 20
const changedLines = [5, 15]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index + 1}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedLines.includes(index + 1) ? `changed ${index + 1}` : `line ${index + 1}`)).join('\n')
}

export const name = 'diff.accessible-viewer-shift-f7-previous'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const headerRow = Locator('.DiffAccessibleViewerHeaderRow')
  const insertedRow = Locator('.DiffAccessibleViewerRowInsertion')

  // side-by-side mode
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await KeyBoard.press('F7')
  await expect(headerRow).toHaveText('1/2: @@ -2,7 +2,7 @@')
  await KeyBoard.press('F7')
  await expect(headerRow).toHaveText('2/2: @@ -12,7 +12,7 @@')
  await expect(insertedRow).toHaveText('15+changed 15')
  await expect(headerRow).toBeFocused()
  await KeyBoard.press('Shift+F7')
  await expect(headerRow).toHaveText('1/2: @@ -2,7 +2,7 @@')
  await expect(insertedRow).toHaveText('5+changed 5')
  await expect(headerRow).toBeFocused()
  // Before the first difference, Shift+F7 wraps to the last one.
  await KeyBoard.press('Shift+F7')
  await expect(headerRow).toHaveText('2/2: @@ -12,7 +12,7 @@')

  await KeyBoard.press('Escape')
  await expect(headerRow).toHaveCount(0)

  // inline mode
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 19)
  // From the editor, Shift+F7 opens the last difference before the cursor.
  await KeyBoard.press('Shift+F7')
  await expect(headerRow).toHaveText('2/2: @@ -12,7 +12,7 @@')
  await KeyBoard.press('Shift+F7')
  await expect(headerRow).toHaveText('1/2: @@ -2,7 +2,7 @@')
  await expect(insertedRow).toHaveText('5+changed 5')
  await expect(headerRow).toBeFocused()
}
