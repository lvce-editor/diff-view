import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-go-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = `package main\n\nfunc run() int {\n\treturn 2\n}\n`
  await FileSystem.writeFile(`${tmpDir}/before.go`, `${shared}var value = 1\n`)
  await FileSystem.writeFile(`${tmpDir}/after.go`, `${shared}var value = 3\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.go`, `${tmpDir}/after.go`)
  await DiffView.setDiffMode('inline')

  const locator1 = Locator('.InlineDiffEditor')
  await expect(locator1).toBeVisible()
  const locator2 = Locator('.InlineDiffEditor [class*="Keyword"]', { hasText: 'package' })
  await expect(locator2).toHaveCount(1)
  const locator3 = Locator('.InlineDiffEditor [class*="Keyword"]', { hasText: 'func' })
  await expect(locator3).toHaveCount(1)
  const locator4 = Locator('.InlineDiffEditor [class*="Keyword"]', { hasText: 'return' })
  await expect(locator4).toHaveCount(1)
}
