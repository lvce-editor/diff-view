import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-line-horizontal-scroll-inline'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  // Firefox scales wheel deltas by application.scrollspeed.firefox (5 by default); pin 1 so the pixel offsets below apply.
  // Reset it afterwards because e2e tests reuse one page.
  await Settings.update({ 'application.scrollspeed.firefox': 1 })
  try {
    const tmpDir = await FileSystem.getTmpDir()
    const longLeft = `${'l'.repeat(300)}LEFTEND`
    const longRight = `${'r'.repeat(300)}RIGHTEND`
    await FileSystem.writeFile(`${tmpDir}/before-inline-scroll.txt`, `first\n${longLeft}`)
    await FileSystem.writeFile(`${tmpDir}/after-inline-scroll.txt`, `first\n${longRight}`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before-inline-scroll.txt`, `${tmpDir}/after-inline-scroll.txt`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')

    const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
    const deletedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: longLeft })
    const insertedRow = Locator('.InlineDiffEditor .EditorRow', { hasText: longRight })
    const scrollBar = Locator('.InlineDiffEditorContent > .DiffEditorHorizontalScrollBar')
    await expect(insertedRow).toHaveCSS('text-indent', '0px')
    await expect(scrollBar).toHaveCSS('display', 'block')

    await inlineRows.dispatchEvent('wheel', {
      bubbles: true,
      deltaMode: 0,
      deltaY: 95,
      shiftKey: true,
    } as unknown as string)

    // The single inline pane scrolls both the removed and the inserted line.
    await expect(deletedRow).toHaveCSS('text-indent', '-95px')
    await expect(insertedRow).toHaveCSS('text-indent', '-95px')
  } finally {
    await Settings.update({ 'application.scrollspeed.firefox': undefined })
  }
}
