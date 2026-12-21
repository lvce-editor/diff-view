import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-json-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.json`, `{\n  "name": "shared",\n  "count": 1\n}\n`)
  await FileSystem.writeFile(`${tmpDir}/after.json`, `{\n  "name": "shared",\n  "count": 2\n}\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.json`, `${tmpDir}/after.json`)
  await DiffView.setDiffMode('inline')

  const locator1 = Locator('.InlineDiffEditor')
  await expect(locator1).toBeVisible()
  const locator2 = Locator('.InlineDiffEditor [class*="String"]', { hasText: 'shared' })
  await expect(locator2).toHaveCount(1)
}
