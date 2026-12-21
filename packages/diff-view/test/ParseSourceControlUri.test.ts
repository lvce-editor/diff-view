import { expect, test } from '@jest/globals'
import { isSourceControlUri, parseSourceControlUri } from '../src/parts/ParseSourceControlUri/ParseSourceControlUri.ts'

test('parseSourceControlUri reads provider, version and file', () => {
  expect(parseSourceControlUri('scm://?provider=git&group=index&ref=HEAD&file=src%2Fa%26b.ts')).toStrictEqual({
    file: 'src/a&b.ts',
    providerId: 'git',
    ref: 'HEAD',
  })
})

test('parseSourceControlUri returns empty values without a query', () => {
  expect(parseSourceControlUri('scm://')).toStrictEqual({ file: '', providerId: '', ref: '' })
})

test('parseSourceControlUri reads the staged version', () => {
  expect(parseSourceControlUri('scm://?provider=git&group=index&ref=INDEX&file=a.ts').ref).toBe('INDEX')
})

test('isSourceControlUri matches only scm uris', () => {
  expect(isSourceControlUri('scm://?provider=git&ref=INDEX&file=a.ts')).toBe(true)
  expect(isSourceControlUri('/workspace/a.ts')).toBe(false)
  expect(isSourceControlUri('data://scm://')).toBe(false)
})
