import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-python-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.py`, `def main():\n    return 2\nvalue = 1\n`)
  await FileSystem.writeFile(`${tmpDir}/after.py`, `def main():\n    return 2\nvalue = 3\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.py`, `${tmpDir}/after.py`)
  await DiffView.setDiffMode('inline')

  const locator1 = Locator('.InlineDiffEditor')
  await expect(locator1).toBeVisible()
  // Shared lines appear once in inline mode and keep their keyword and number tokens.
  const locator2 = Locator('.InlineDiffEditor [class*="Keyword"]', { hasText: 'def' })
  await expect(locator2).toHaveCount(1)
  const locator3 = Locator('.InlineDiffEditor [class*="Keyword"]', { hasText: 'return' })
  await expect(locator3).toHaveCount(1)
  const locator4 = Locator('.InlineDiffEditor [class*="Numeric"]', { hasText: '2' })
  await expect(locator4).toHaveCount(1)
}
