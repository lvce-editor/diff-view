import { expect, test } from '@jest/globals'
import { parseSourceControlUri } from '../src/parts/ParseSourceControlUri/ParseSourceControlUri.ts'

test('parseSourceControlUri reads provider, version and file', () => {
  expect(parseSourceControlUri('scm://?provider=git&group=index&ref=HEAD&file=src%2Fa%26b.ts')).toEqual({
    file: 'src/a&b.ts',
    providerId: 'git',
    ref: 'HEAD',
  })
})

test('parseSourceControlUri returns empty values without a query', () => {
  expect(parseSourceControlUri('scm://')).toEqual({ file: '', providerId: '', ref: '' })
})
