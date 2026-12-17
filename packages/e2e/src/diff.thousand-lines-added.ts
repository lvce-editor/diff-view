import type { Test } from '@lvce-editor/test-with-playwright'

const getContent = (): string => {
  const lines: string[] = []

  for (let lineNumber = 1; lineNumber <= 1000; lineNumber++) {
    lines.push(`line ${lineNumber}`)
  }

  return lines.join('\n')
}

export const name = 'diff.thousand-lines-added'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, ``)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, getContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const contentLeft = Locator('.DiffEditorContentLeft')
  const contentRight = Locator('.DiffEditorContentRight')

  await expect(contentLeft).toHaveText('')
  await expect(contentRight).toContainText('line 1')
  const expectedLocator0 = Locator('.DiffScrollBar')
  await expect(expectedLocator0).toHaveCount(1)
}
