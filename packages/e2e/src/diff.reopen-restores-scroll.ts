import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.reopen-restores-scroll'

// The only change is on line 60, so a first open reveals it with about a third of the visible rows of context above it and starts at line 50.
const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 300; index++) {
    lines.push(index === 60 ? changedLine : `shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Main, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('new value'))
  await FileSystem.writeFile(`${tmpDir}/before-inline.txt`, getContent('old inline value'))
  await FileSystem.writeFile(`${tmpDir}/after-inline.txt`, getContent('new inline value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Side by side: scroll from the first change down to line 151, close and reopen.
  const firstLeftRow = Locator('.DiffEditorContentLeft .EditorRow').nth(0)
  const firstRightRow = Locator('.DiffEditorContentRight .EditorRow').nth(0)
  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await expect(firstLeftRow).toHaveText('shared line 50')
  await DiffView.handleWheel(1, 94)
  await expect(firstLeftRow).toHaveText('shared line 144')
  await Main.closeAllEditors()

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await expect(firstLeftRow).toHaveText('shared line 144')
  await expect(firstRightRow).toHaveText('shared line 144')
  await Main.closeAllEditors()

  // Inline: the deleted and inserted line take two rows, so the scrolled row shows line 143.
  const firstInlineRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow').nth(0)
  await Settings.update({ 'diffEditor.renderSideBySide': false })
  try {
    await DiffView.open(`${tmpDir}/before-inline.txt`, `${tmpDir}/after-inline.txt`)
    await expect(firstInlineRow).toHaveText('shared line 50')
    await DiffView.handleWheel(1, 94)
    await expect(firstInlineRow).toHaveText('shared line 143')
    await Main.closeAllEditors()

    await DiffView.open(`${tmpDir}/before-inline.txt`, `${tmpDir}/after-inline.txt`)
    await expect(firstInlineRow).toHaveText('shared line 143')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
