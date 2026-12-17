import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-drag'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

const getLargeFileContent = (bottomLine: string): string => {
  const lines: string[] = []
  for (let index = 1; index <= 900; index++) {
    lines.push(`shared line ${index}`)
  }
  lines.push(bottomLine)
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getLargeFileContent('drag bottom before'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getLargeFileContent('drag bottom after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const firstLineNumber = Locator('.DiffEditorContentLeft .DiffEditorLineNumber', { hasText: '1' })
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(firstLineNumber).toBeVisible()

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleScrollBarPointerDown', 20)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleScrollBarPointerMove', 400)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleScrollBarPointerUp', 400)

  await expect(leftRows).toContainText('drag bottom before')
  await expect(rightRows).toContainText('drag bottom after')
}
