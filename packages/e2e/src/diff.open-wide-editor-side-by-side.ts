import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.open-wide-editor-side-by-side'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared\nold line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared\nnew line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await Command.execute('Layout.handleResize', 1600, 900)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const contentLeft = Locator('.DiffEditorContentLeft')
    const contentRight = Locator('.DiffEditorContentRight')
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    await expect(contentLeft).toContainText('old line')
    await expect(contentRight).toContainText('new line')
    await expect(inlineDiffEditor).toHaveCount(0)
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
