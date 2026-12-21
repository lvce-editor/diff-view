import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 1600
const changedRows = [10, 500, 1500]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedRows.includes(index) ? `changed ${index}` : `line ${index}`)).join('\n')
}

export const name = 'diff.command-palette-next-change'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, QuickPick, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Switching to inline mode saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const nextChange = Locator('.QuickPickItem', { hasText: 'Diff Editor: Go to Next Change' })
    const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const cursor = Locator('.EditorCursorRight')
    const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
    const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

    // Side by side: the command palette entry moves the cursor to the next change and reveals it.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 0, 10)
    await QuickPick.open()
    await QuickPick.setValue('>Diff Editor: Go to Next Change')
    await expect(nextChange).toBeVisible()
    await QuickPick.selectItem('Diff Editor: Go to Next Change')
    await expect(rightRows).toContainText('changed 500')
    await expect(rightRows).toContainText('line 497')
    await expect(cursor).toHaveCSS('top', '60px')

    // Inline: from the change at line 500, the same entry reveals the next change further down in the inline view.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setCursorPosition', 0, 500)
    await QuickPick.open()
    await QuickPick.setValue('>Diff Editor: Go to Next Change')
    await expect(nextChange).toBeVisible()
    await QuickPick.selectItem('Diff Editor: Go to Next Change')
    await expect(insertedRows).toHaveText('changed 1500')
    // Inline mode has no caret element, so the scroll position is checked through the rows around the change.
    await expect(inlineRows).toContainText('line 1497')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
