import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-markers-positions'

// 100 rows in total, so each row is exactly 1% of the scroll bar and the marker stops are whole percentages.
const insertionIndex = 75

const getLines = (count: number): string[] => {
  return Array.from({ length: count }, (_, index) => `line ${index + 1}`)
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const before = getLines(99)
  const after = [...before.slice(0, insertionIndex), 'inserted at 75 percent', ...before.slice(insertionIndex)]
  await FileSystem.writeFile(`${tmpDir}/before.txt`, before.join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, after.join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The insertion is row 75 of 100, so its change marker covers 75% to 76% of the scroll bar.
  // Checked as the generated gradient stops (the scroll bar's background image), not as a pixel position.
  // The marker color comes from the theme's overview ruler color (--DiffOverviewInsertedForeground), which the test theme sets to #3fb950.
  const scrollBar = Locator('.DiffScrollBar')
  await expect(scrollBar).toHaveCSS(
    'background-image',
    'linear-gradient(rgba(0, 0, 0, 0) 75%, rgb(63, 185, 80) 75%, rgb(63, 185, 80) 76%, rgba(0, 0, 0, 0) 76%)',
  )
}
