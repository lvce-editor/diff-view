import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.open-reveals-first-change-inline'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

// The only change is on line 2000, far below the first screen of rows.
const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 1999; index++) {
    lines.push(`shared line ${index}`)
  }
  lines.push(changedLine)
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('new value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // A narrow editor opens the diff in inline mode.
  await Command.execute('Layout.handleResize', 760, 600)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
    await expect(inlineDiffEditor).toBeVisible()
    await expect(inlineRows).toContainText('new value')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
