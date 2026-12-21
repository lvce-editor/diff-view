import { expect, test } from '@jest/globals'
import { getSyntaxLanguage } from '../src/parts/GetSyntaxLanguage/GetSyntaxLanguage.ts'

const languages = [
  { extensions: ['.ts'], id: 'typescript', tokenize: 'typescript' },
  { extensions: ['.js'], id: 'javascript', tokenize: 'javascript' },
  { extensions: ['.json'], id: 'json', tokenize: 'json' },
  { extensions: ['.md'], id: 'markdown', tokenize: 'markdown' },
  { fileNames: ['.env'], id: 'env', tokenize: 'env' },
  { fileNames: ['Dockerfile'], id: 'dockerfile', tokenize: 'dockerfile' },
] as const

test.each([
  {
    args: ['file.ts', languages],
    expected: { languageId: 'typescript', tokenizerPath: 'typescript' },
    name: 'getSyntaxLanguage returns the correct language for a .ts file',
  },
  {
    args: ['file.js', languages],
    expected: { languageId: 'javascript', tokenizerPath: 'javascript' },
    name: 'getSyntaxLanguage returns the correct language for a .js file',
  },
  {
    args: ['Makefile', languages],
    expected: { languageId: 'unknown', tokenizerPath: '' },
    name: 'getSyntaxLanguage returns unknown for file without extension',
  },
  {
    args: ['/path/to/Dockerfile', languages],
    expected: { languageId: 'dockerfile', tokenizerPath: 'dockerfile' },
    name: 'getSyntaxLanguage matches by file name',
  },
  {
    args: ['File.TS', languages],
    expected: { languageId: 'typescript', tokenizerPath: 'typescript' },
    name: 'getSyntaxLanguage handles extension case insensitivity',
  },
  {
    args: ['file.test.ts', languages],
    expected: { languageId: 'typescript', tokenizerPath: 'typescript' },
    name: 'getSyntaxLanguage handles second extension for .test.ts files',
  },
  {
    args: ['file.ts?query=1', languages],
    expected: { languageId: 'typescript', tokenizerPath: 'typescript' },
    name: 'getSyntaxLanguage handles uri with query string',
  },
  { args: ['file.ts', []], expected: { languageId: 'unknown', tokenizerPath: '' }, name: 'getSyntaxLanguage handles empty languages list' },
  {
    args: ['custom.ext', [{ extensions: ['.ext'], id: 'custom' }]],
    expected: { languageId: 'custom', tokenizerPath: '' },
    name: 'getSyntaxLanguage handles language with no tokenizer',
  },
] as const)('$name', ({ args, expected }) => {
  expect(getSyntaxLanguage(args[0], args[1])).toStrictEqual(expected)
})

test('getSyntaxLanguage reads the file name of a source control uri from its query', () => {
  expect(getSyntaxLanguage('scm://?file=src%2Fa.ts&group=index&provider=git&ref=INDEX&root=repo', languages)).toStrictEqual({
    languageId: 'typescript',
    tokenizerPath: 'typescript',
  })
})
