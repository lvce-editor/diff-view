import type { Test } from '@lvce-editor/test-with-playwright'

// toHaveCSS also accepts a regular expression at runtime.
const RE_NEGATIVE_PIXELS = /^-\d+(\.\d+)?px$/

export const name = 'diff.long-line-horizontal-scroll-right-pane'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLeft = `${'l'.repeat(300)}LEFTEND`
  const longRight = `${'r'.repeat(300)}RIGHTEND`
  // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
  await FileSystem.writeFile(`${tmpDir}/before-right-pane.txt`, `first\n${longLeft}`)
  await FileSystem.writeFile(`${tmpDir}/after-right-pane.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-right-pane.txt`, `${tmpDir}/after-right-pane.txt`)

  const leftRow = Locator('.DiffEditorContentLeft .EditorRow', { hasText: longLeft })
  const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const rightScrollBar = Locator('.DiffEditorContentRight > .DiffEditorHorizontalScrollBar')
  const cursor = Locator('.EditorCursorRight')
  await expect(rightRow).toHaveCSS('text-indent', '0px')
  await expect(rightScrollBar).toHaveCSS('display', 'block')

  // A cursor placed at the end of the long line is outside of the visible part of the pane.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', longRight.length, 1)
  await expect(cursor).toHaveCSS('display', 'none')

  await rightRows.dispatchEvent('wheel', {
    bubbles: true,
    deltaMode: 0,
    deltaY: 9_999_999,
    shiftKey: true,
  } as unknown as string)

  // Scrolling to the end makes the end of the line, and with it the cursor, visible. The left pane follows, to the same offset.
  await expect(cursor).toHaveCSS('display', 'block')
  await expect(leftRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)
  await expect(rightRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)
}
