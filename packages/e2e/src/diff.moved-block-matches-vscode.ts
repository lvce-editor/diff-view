import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.moved-block-matches-vscode'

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
  // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
  await FileSystem.writeFile(`${tmpDir}/before-moved-block.txt`, [...movedFunction, ...otherFunctions].join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after-moved-block.txt`, [...otherFunctions, ...movedFunction].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-moved-block.txt`, `${tmpDir}/after-moved-block.txt`)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  // The top of the file is visible first: the moved function is deleted there.
  await expect(deletedRows).toHaveCount(movedFunction.length)
  const firstDeletedRow = deletedRows.nth(0)
  await expect(firstDeletedRow).toContainText('export const formatDate')
  // Scroll to the bottom, where the moved function is inserted.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(insertedRows).toHaveCount(movedFunction.length)
  const firstInsertedRow = insertedRows.nth(0)
  const closingBraceRow = insertedRows.nth(movedFunction.length - 2)
  await expect(firstInsertedRow).toContainText('export const formatDate')
  await expect(closingBraceRow).toContainText('}')
}
