import type { Test } from '@lvce-editor/test-with-playwright'

// toHaveCSS also accepts a regular expression at runtime.
const RE_NEGATIVE_PIXELS = /^-\d+(\.\d+)?px$/

export const name = 'diff.long-line-cursor-end-reveals-column'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLeft = `${'l'.repeat(300)}LEFTEND`
  const longRight = `${'r'.repeat(300)}RIGHTEND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\n${longLeft}`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const input = Locator('.DiffEditorInput')
  const cursor = Locator('.EditorCursorRight')
  const leftRow = Locator('.DiffEditorContentLeft .EditorRow', { hasText: longLeft })
  const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)
  await expect(cursor).toHaveCSS('display', 'block')
  await expect(rightRow).toHaveCSS('text-indent', '0px')

  await KeyBoard.press('End')

  // The pane scrolls so that the cursor at the end of the long line stays visible.
  await expect(rightRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)
  await expect(cursor).toHaveCSS('display', 'block')
  // Horizontal scrolling is synced, so the left pane follows to its own end of the range.
  await expect(leftRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)

  await KeyBoard.press('Home')

  await expect(rightRow).toHaveCSS('text-indent', '0px')
  await expect(leftRow).toHaveCSS('text-indent', '0px')
}
