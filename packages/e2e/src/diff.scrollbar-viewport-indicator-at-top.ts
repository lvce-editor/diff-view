import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.scrollbar-viewport-indicator-at-top'

const getLongContent = (firstLine: string): string => {
  const lines = [firstLine]
  for (let index = 1; index <= 900; index++) {
    lines.push(`shared line ${index}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // The first change is on line 1, so opening the diff reveals the top and the viewport indicator must sit at the top of the scroll bar.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getLongContent('before first'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getLongContent('after first'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const thumb = Locator('.DiffScrollBarThumb')
  await expect(thumb).toBeVisible()
  await expect(thumb).toHaveCSS('top', '0px')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  await expect(inlineRows).toContainText('before first')
  await expect(thumb).toHaveCSS('top', '0px')
}
