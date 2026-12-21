import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.layout'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const value = cat`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const value = cut`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setLayout', 'horizontal')

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const horizontalRoot = Locator('.DiffPrototypeLayout--horizontal')
  const horizontalSash = Locator('.SashVertical')

  await expect(horizontalRoot).toBeVisible()
  await expect(horizontalSash).toHaveCount(1)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setLayout', 'vertical')

  const verticalRoot = Locator('.DiffPrototypeLayout--vertical')
  const verticalSash = Locator('.SashHorizontal')

  await expect(verticalRoot).toBeVisible()
  await expect(verticalSash).toHaveCount(1)
}
