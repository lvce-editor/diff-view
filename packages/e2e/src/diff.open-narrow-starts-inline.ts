import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.open-narrow-starts-inline'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared\nold line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared\nnew line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await Command.execute('Layout.handleResize', 760, 600)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')
    await expect(inlineDiffEditor).toBeVisible()
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Side by side diff')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
