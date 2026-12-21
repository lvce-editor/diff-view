import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.reveal-first-change-centered-inline'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

// A narrow editor opens the diff in inline mode.
const narrowWidth = 760

// A tall editor shows about 60 rows, so a third of the viewport is about 20 rows of context above the change.
const tallHeight = 1300

// The only change is on line 1950 of 2000, far below the first screen of rows.
const changedLineNumber = 1950

const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 2000; index++) {
    lines.push(index === changedLineNumber ? changedLine : `shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('new value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await Command.execute('Layout.handleResize', narrowWidth, tallHeight)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const inlineDiffEditor = Locator('.InlineDiffEditor')
    await expect(inlineDiffEditor).toBeVisible()
    const insertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
    await expect(insertedRows).toHaveText('new value')
    // The first rendered row is about 20 rows above the change, not 3 as before.
    const firstRow = Locator('.InlineDiffEditor .EditorRow').nth(0)
    await expect(firstRow).toHaveText('shared line 1930')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
