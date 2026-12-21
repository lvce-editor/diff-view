import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-viewport-indicator-height-proportional'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

const getLongContent = (firstLine: string): string => {
  const lines = [firstLine]
  for (let index = 1; index < 448; index++) {
    lines.push(`shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  try {
    const tmpDir = await FileSystem.getTmpDir()
    await FileSystem.writeFile(`${tmpDir}/before.txt`, getLongContent('before first'))
    await FileSystem.writeFile(`${tmpDir}/after.txt`, getLongContent('after first'))
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workspace.setUri', tmpDir)

    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    // Height is the visible fraction of the track (track height squared over total content height, with a minimum slider size).
    // The harness cannot compare two measurements in one test, so this pins the measured value for this pinned layout;
    // the GetScrollBarHeight unit tests cover the formula itself. The 642px track and 448 rows of 20px give 642 * 642 / 8960 = 46.0004px,
    // which every browser reports as 46px despite their different sub-pixel rounding.
    const thumb = Locator('.DiffScrollBarThumb')
    await expect(thumb).toHaveCSS('height', '46px')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
