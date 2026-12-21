import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-line-numbers-aligned-mixed-widths'

const getContent = (firstLine: string): string => {
  const lines: string[] = [firstLine]
  for (let lineNumber = 2; lineNumber <= 12; lineNumber++) {
    lines.push(`line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('line 1'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('changed line 1'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  // Row N holds cells 2N (original) and 2N + 1 (modified). Line k sits in row k for k >= 2 because
  // row 0 and row 1 are the deleted and inserted versions of line 1. Lines 9 and 10 mix one-digit and
  // two-digit numbers. Each row's two cells are equal-width flex columns with right-aligned text.
  const columns = Locator('.InlineDiffEditor .DiffEditorLineNumberColumn')
  const lineNine = columns.nth(18)
  const lineNineModified = columns.nth(19)
  const lineTen = columns.nth(20)
  const lineTenModified = columns.nth(21)

  await expect(lineNine).toHaveText('9')
  await expect(lineNineModified).toHaveText('9')
  await expect(lineTen).toHaveText('10')
  await expect(lineTenModified).toHaveText('10')
  await expect(lineNine).toHaveCSS('text-align', 'right')
  await expect(lineNineModified).toHaveCSS('text-align', 'right')
  await expect(lineTen).toHaveCSS('text-align', 'right')
  await expect(lineTenModified).toHaveCSS('text-align', 'right')
}
