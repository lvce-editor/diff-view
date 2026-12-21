import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.external-file-change-keeps-scroll-position'

const getContent = (line55: string, lastLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 200; index++) {
    lines.push(index === 55 ? line55 : `shared line ${index}`)
  }
  lines.push(lastLine)
  return lines.join('\n')
}

// A line in view is changed in the modified file outside the diff view while it is scrolled.
// The diff reloads and stays at the same position instead of jumping to the first change.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('shared line 55', 'old value'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('shared line 55', 'new value'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const firstRightRow = Locator('.DiffEditorContentRight .EditorRow').nth(0)
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, -9999)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 1000)
  await expect(firstRightRow).toHaveText('shared line 51')

  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('changed line 55', 'new value'))

  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('changed line 55')
  await expect(firstRightRow).toHaveText('shared line 51')
}
