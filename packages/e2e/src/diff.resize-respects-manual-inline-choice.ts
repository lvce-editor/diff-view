import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.resize-respects-manual-inline-choice'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared\nold line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared\nnew line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const horizontalEditor = Locator('.DiffEditorHorizontal')
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    await expect(horizontalEditor).toBeVisible()

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    await expect(inlineDiffEditor).toBeVisible()

    await Command.execute('Layout.handleResize', 760, 600)
    await expect(inlineDiffEditor).toBeVisible()

    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
    await expect(inlineDiffEditor).toBeVisible()
    await expect(inlineDiffEditor).toContainText('new line')
    await expect(horizontalEditor).toHaveCount(0)
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
    // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
