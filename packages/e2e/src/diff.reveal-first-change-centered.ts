import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.reveal-first-change-centered'

// Playwright's default viewport, restored because e2e tests reuse one page.
const defaultWidth = 1280
const defaultHeight = 720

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
  await Command.execute('Layout.handleResize', defaultWidth, tallHeight)
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    // The deleted row only renders inside the viewport, so it existing proves the first change was scrolled into view.
    const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
    await expect(deletedRows).toHaveCount(1)
    await expect(deletedRows).toHaveText('old value')
    // The first rendered row is about 20 rows above the change, not 3 as before.
    const firstRow = Locator('.DiffEditorContentLeft .EditorRow').nth(0)
    await expect(firstRow).toHaveText('shared line 1930')
  } finally {
    await Command.execute('Layout.handleResize', defaultWidth, defaultHeight)
  }
}
