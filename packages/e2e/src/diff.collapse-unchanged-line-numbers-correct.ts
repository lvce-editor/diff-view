import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapse-unchanged-line-numbers-correct'

const getContent = (changedLine: string): string => {
  const lines: string[] = []
  for (let lineNumber = 1; lineNumber <= 1000; lineNumber++) {
    lines.push(lineNumber === 500 ? changedLine : `line ${lineNumber}`)
  }
  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getContent('line 500'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getContent('changed line 500'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await Command.execute('DiffView.toggleCollapseUnchangedRegions')

  for (const side of ['Left', 'Right']) {
    const lineNumbers = Locator(`.DiffEditorContent${side} .DiffEditorLineNumber`)
    const firstLineNumber = lineNumbers.nth(0)
    const changedLineNumber = lineNumbers.nth(3)
    const lineNumberAfterChange = lineNumbers.nth(4)
    const lastLineNumber = lineNumbers.nth(6)

    await expect(lineNumbers).toHaveCount(7)
    await expect(firstLineNumber).toHaveText('497')
    // Changed rows carry a +/- indicator in the line-number cell (deleted on the left, inserted on the right).
    // The number comes first; the +/− indicator sits in its own column after it.
    await expect(changedLineNumber).toHaveText(side === 'Left' ? '500−' : '500+')
    await expect(lineNumberAfterChange).toHaveText('501')
    await expect(lastLineNumber).toHaveText('503')
  }

  await DiffView.setDiffMode('inline')

  // Each inline row has an original column followed by a modified column, so row N uses cells 2N and 2N + 1.
  const inlineLineNumbers = Locator('.InlineDiffEditor .DiffEditorLineNumber')
  const inlineColumns = Locator('.InlineDiffEditor .DiffEditorLineNumberColumn')
  await expect(inlineLineNumbers).toHaveCount(10)
  await expect(inlineColumns).toHaveCount(20)

  // Hidden bar above, context rows with both numbers, a deleted row with only the original number,
  // an inserted row with only the modified number, and a hidden bar below.
  const expectedColumnTexts = [
    '',
    '',
    '497',
    '497',
    '498',
    '498',
    '499',
    '499',
    '500',
    '',
    '',
    '500',
    '501',
    '501',
    '502',
    '502',
    '503',
    '503',
    '',
    '',
  ]
  for (const [index, expectedText] of expectedColumnTexts.entries()) {
    const column = inlineColumns.nth(index)
    await expect(column).toHaveText(expectedText)
  }
}
