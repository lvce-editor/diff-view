import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-cursor'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // Pin the layout width so the diff mode does not depend on widths left by earlier tests in the shared page.
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    const tmpDir = await FileSystem.getTmpDir()
    const content = Array.from({ length: 900 }, (_, index) => `shared line ${index + 1}`).join('\n')
    await FileSystem.writeFile(`${tmpDir}/before.txt`, `${content}\nbottom before`)
    await FileSystem.writeFile(`${tmpDir}/after.txt`, `${content}\nbottom after`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    // The diff opens revealed at its first change. This test starts from the top, as it did before the reveal,
    // so the scroll-cursor checks below run from the same position.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.handleWheel', 0, -9_999_999)

    const scrollBar = Locator('.DiffScrollBar')
    const scrollBarThumb = Locator('.DiffScrollBarThumb')
    for (const mode of ['side-by-side', 'inline'] as const) {
      // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
      await Command.execute('DiffView.setDiffMode', mode)
      await expect(scrollBar).toHaveCSS('cursor', 'default')
      await expect(scrollBarThumb).toHaveCSS('cursor', 'default')

      const diffRows = Locator(mode === 'inline' ? '.InlineDiffEditor .DiffEditorRows' : '.DiffEditorContentLeft .DiffEditorRows')
      // Wait for the mode's rows to render before dispatching input, so the wheel does not race the mode switch.
      await expect(diffRows).toHaveCount(1)
      await diffRows.dispatchEvent('wheel', {
        bubbles: true,
        deltaMode: 0,
        deltaY: 9_999_999,
      } as unknown as string)

      await expect(diffRows).toContainText('bottom before')
      if (mode === 'inline') {
        await expect(diffRows).toContainText('bottom after')
      } else {
        const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
        await expect(rightRows).toContainText('bottom after')
      }
    }
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
