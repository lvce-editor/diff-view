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
    await expect(changedLineNumber).toHaveText(side === 'Left' ? '−500' : '+500')
    await expect(lineNumberAfterChange).toHaveText('501')
    await expect(lastLineNumber).toHaveText('503')
  }

  await DiffView.setDiffMode('inline')

  const inlineLineNumbers = Locator('.InlineDiffEditor .DiffEditorLineNumber')
  const hiddenBarAboveLineNumber = inlineLineNumbers.nth(0)
  const firstContextLineNumber = inlineLineNumbers.nth(1)
  const deletedLineNumber = inlineLineNumbers.nth(4)
  const insertedLineNumber = inlineLineNumbers.nth(5)
  const lastContextLineNumber = inlineLineNumbers.nth(8)
  const hiddenBarBelowLineNumber = inlineLineNumbers.nth(9)

  await expect(inlineLineNumbers).toHaveCount(10)
  await expect(hiddenBarAboveLineNumber).toHaveText('')
  await expect(firstContextLineNumber).toHaveText('497 497')
  await expect(deletedLineNumber).toHaveText('500 ')
  await expect(insertedLineNumber).toHaveText(' 500')
  await expect(lastContextLineNumber).toHaveText('503 503')
  await expect(hiddenBarBelowLineNumber).toHaveText('')
}
