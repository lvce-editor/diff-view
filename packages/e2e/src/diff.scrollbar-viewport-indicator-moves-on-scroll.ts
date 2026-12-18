import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-viewport-indicator-moves-on-scroll'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

const getLongContent = (firstLine: string): string => {
  const lines = [firstLine]
  for (let index = 1; index <= 900; index++) {
    lines.push(`shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // Pin the layout so the measured indicator offsets are stable across the shared page.
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    const tmpDir = await FileSystem.getTmpDir()
    await FileSystem.writeFile(`${tmpDir}/before.txt`, getLongContent('before first'))
    await FileSystem.writeFile(`${tmpDir}/after.txt`, getLongContent('after first'))
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const thumb = Locator('.DiffScrollBarThumb')
    await expect(thumb).toHaveCSS('top', '0px')

    for (const mode of ['side-by-side', 'inline'] as const) {
      // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
      await Command.execute('DiffView.setDiffMode', mode)
      // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
      await Command.execute('DiffView.handleWheel', 0, -9_999_999)
      await expect(thumb).toHaveCSS('top', '0px')

      // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
      await Command.execute('DiffView.handleWheel', 0, 9_999_999)
      // At the end the thumb sits flush with the bottom: track height 645px minus its 30px thumb.
      await expect(thumb).toHaveCSS('top', '615px')

      // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
      await Command.execute('DiffView.handleWheel', 0, -9_999_999)
      await expect(thumb).toHaveCSS('top', '0px')
    }
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
