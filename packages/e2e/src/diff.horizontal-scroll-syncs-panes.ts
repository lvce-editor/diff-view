import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.horizontal-scroll-syncs-panes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  // Firefox scales wheel deltas by application.scrollspeed.firefox (5 by default); pin 1 so the pixel offsets below apply.
  // Reset it afterwards because e2e tests reuse one page.
  await Settings.update({ 'application.scrollspeed.firefox': 1 })
  try {
    const tmpDir = await FileSystem.getTmpDir()
    const longLeft = `${'l'.repeat(300)}LEFTEND`
    const longRight = `${'r'.repeat(300)}RIGHTEND`
    // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
    await FileSystem.writeFile(`${tmpDir}/before-syncs-panes.txt`, `first\n${longLeft}`)
    await FileSystem.writeFile(`${tmpDir}/after-syncs-panes.txt`, `first\n${longRight}`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-syncs-panes.txt`, `${tmpDir}/after-syncs-panes.txt`)

    const leftRow = Locator('.DiffEditorContentLeft .EditorRow', { hasText: longLeft })
    const rightRow = Locator('.DiffEditorContentRight .EditorRow', { hasText: longRight })
    const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    await expect(leftRow).toHaveCSS('text-indent', '0px')
    await expect(rightRow).toHaveCSS('text-indent', '0px')

    // A horizontal wheel over the modified (right) pane scrolls both panes by the same amount.
    await rightRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaX: 50,
    } as unknown as string)

    await expect(rightRow).toHaveCSS('text-indent', '-50px')
    await expect(leftRow).toHaveCSS('text-indent', '-50px')

    // Shift + vertical wheel over the original (left) pane scrolls both panes as well.
    await leftRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaY: 30,
      shiftKey: true,
    } as unknown as string)

    await expect(leftRow).toHaveCSS('text-indent', '-80px')
    await expect(rightRow).toHaveCSS('text-indent', '-80px')
  } finally {
    await Settings.update({ 'application.scrollspeed.firefox': undefined })
  }
}
