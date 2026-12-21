import type { Test } from '@lvce-editor/test-with-playwright'

const lineCount = 100
const changedRows = [10, 50, 80]

const getBeforeContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => `line ${index}`).join('\n')
}

const getAfterContent = (): string => {
  return Array.from({ length: lineCount }, (_, index) => (changedRows.includes(index) ? `changed ${index}` : `line ${index}`)).join('\n')
}

export const name = 'diff.jump-to-change-announces-change-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, getBeforeContent())
  await FileSystem.writeFile(`${tmpDir}/after.txt`, getAfterContent())
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  await DiffView.setDiffMode('inline')

  // The live region exists before navigation, so screen readers observe its text change.
  const status = Locator('.InlineDiffEditor .DiffEditorAriaStatus')
  await expect(status).toHaveCount(1)
  await expect(status).toHaveAttribute('role', 'status')
  await expect(status).toHaveAttribute('aria-live', 'polite')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 10)

  await Command.execute('DiffView.jumpToNextChange')
  await expect(status).toHaveText('Change 2 of 3: original line 51, 1 lines changed, modified line 51, 1 lines changed')

  await Command.execute('DiffView.jumpToPreviousChange')
  await expect(status).toHaveText('Change 1 of 3: original line 11, 1 lines changed, modified line 11, 1 lines changed')
}
