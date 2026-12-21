import type { Test } from '@lvce-editor/test-with-playwright'

const zeroWidthNonJoiner = '\u{200C}'
const formFeed = '\u{C}'

export const name = 'diff.invisible-zero-width-non-joiner'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `reenter`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `re${zeroWidthNonJoiner}enter`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toContainText('reenter')
  await expect(afterPane).toContainText(`re${formFeed}enter`)
  await expect(changedTokens).toHaveCount(2)
}
