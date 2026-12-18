import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-go'

// Unchanged lines keep whole tokens; changed lines are split into per-character diff spans, so keywords are checked on shared lines.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = `package main\n\nfunc run() int {\n\treturn 2\n}\n`
  await FileSystem.writeFile(`${tmpDir}/before.go`, `${shared}var value = 1\n`)
  await FileSystem.writeFile(`${tmpDir}/after.go`, `${shared}var value = 3\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.go`, `${tmpDir}/after.go`)

  for (const side of ['DiffEditorContentLeft', 'DiffEditorContentRight']) {
    const locator1 = Locator(`.${side} [class*="Keyword"]`, { hasText: 'package' })
    await expect(locator1).toHaveCount(1)
    const locator2 = Locator(`.${side} [class*="Keyword"]`, { hasText: 'func' })
    await expect(locator2).toHaveCount(1)
    const locator3 = Locator(`.${side} [class*="Keyword"]`, { hasText: 'return' })
    await expect(locator3).toHaveCount(1)
  }
}
