import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-line-horizontal-scroll-inline'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLeft = `${'l'.repeat(300)}LEFTEND`
  const longRight = `${'r'.repeat(300)}RIGHTEND`
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `first\n${longLeft}`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `first\n${longRight}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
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
}
