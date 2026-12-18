import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.syntax-highlighting-json'

// Unchanged lines keep whole tokens; changed lines are split into per-character diff spans, so strings are checked on shared lines.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.json`, `{\n  "name": "shared",\n  "count": 1\n}\n`)
  await FileSystem.writeFile(`${tmpDir}/after.json`, `{\n  "name": "shared",\n  "count": 2\n}\n`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.json`, `${tmpDir}/after.json`)

  for (const side of ['DiffEditorContentLeft', 'DiffEditorContentRight']) {
    const locator1 = Locator(`.${side} [class*="String"]`, { hasText: 'shared' })
    await expect(locator1).toHaveCount(1)
  }
}
