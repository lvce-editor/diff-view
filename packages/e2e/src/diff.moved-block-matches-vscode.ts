import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.moved-block-matches-vscode'

// Skipped until a diff-worker release that includes lvce-editor/diff-worker#49 reaches the packaged editor.
export const skip = 1

const movedFunction = [
  'export const formatDate = (date: Date): string => {',
  "  const year = date.getFullYear().toString().padStart(4, '0')",
  "  const month = (date.getMonth() + 1).toString().padStart(2, '0')",
  "  const day = date.getDate().toString().padStart(2, '0')",
  '  return `${year}-${month}-${day}`',
  '}',
  '',
]

const otherFunctions: string[] = []
for (let index = 0; index < 6; index += 1) {
  otherFunctions.push(`export const helper${index} = (value: number): number => {`, `  return value * ${index + 2}`, '}', '')
}
otherFunctions.pop()

// Same result as VS Code's diff editor: lines 1-7 deleted on the left, lines 24-30 inserted on the right, everything else unchanged.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, [...movedFunction, ...otherFunctions].join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, [...otherFunctions, ...movedFunction].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(deletedRows).toHaveCount(movedFunction.length)
  await expect(insertedRows).toHaveCount(movedFunction.length)
  const firstDeletedRow = deletedRows.nth(0)
  const firstInsertedRow = insertedRows.nth(0)
  const closingBraceRow = insertedRows.nth(movedFunction.length - 2)
  await expect(firstDeletedRow).toContainText('export const formatDate')
  await expect(firstInsertedRow).toContainText('export const formatDate')
  await expect(closingBraceRow).toContainText('}')
}
