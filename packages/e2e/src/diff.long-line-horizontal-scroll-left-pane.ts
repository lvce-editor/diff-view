import type { Test } from '@lvce-editor/test-with-playwright'

// toHaveCSS also accepts a regular expression at runtime.
const RE_NEGATIVE_PIXELS = /^-\d+(\.\d+)?px$/

export const name = 'diff.long-line-horizontal-scroll-left-pane'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  // Firefox scales wheel deltas by application.scrollspeed.firefox (5 by default); pin 1 so the pixel offsets below apply.
  // Reset it afterwards because e2e tests reuse one page.
  await Settings.update({ 'application.scrollspeed.firefox': 1 })
  try {
    const tmpDir = await FileSystem.getTmpDir()
    const longLeft = `${'l'.repeat(300)}LEFTEND`
    const longRight = `${'r'.repeat(300)}RIGHTEND`
    // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
    await FileSystem.writeFile(`${tmpDir}/before-left-pane.txt`, `first\n${longLeft}`)
    await FileSystem.writeFile(`${tmpDir}/after-left-pane.txt`, `first\n${longRight}`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-left-pane.txt`, `${tmpDir}/after-left-pane.txt`)

    const leftRow = Locator('.DiffEditorContentLeft .EditorRow', { hasText: longLeft })
    const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
    const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    const leftScrollBar = Locator('.DiffEditorContentLeft > .DiffEditorHorizontalScrollBar')
    await expect(leftRow).toHaveCSS('text-indent', '0px')
    await expect(leftScrollBar).toHaveCSS('display', 'block')

    await leftRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaY: 95,
      shiftKey: true,
    } as unknown as string)

    // The other pane scrolls by the same amount.
    await expect(leftRow).toHaveCSS('text-indent', '-95px')
    await expect(rightRow).toHaveCSS('text-indent', '-95px')

    await leftRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaX: 9_999_999,
    } as unknown as string)

    // At the end of the range, the end of the line plus the row padding fill the pane exactly.
    await expect(leftRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)
    await expect(rightRow).toHaveCSS('text-indent', RE_NEGATIVE_PIXELS as unknown as string)

    await leftRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaY: -9_999_999,
      shiftKey: true,
    } as unknown as string)

    await expect(leftRow).toHaveCSS('text-indent', '0px')
    await expect(rightRow).toHaveCSS('text-indent', '0px')
  } finally {
    await Settings.update({ 'application.scrollspeed.firefox': undefined })
  }
}
