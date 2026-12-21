import { expect, test } from '@jest/globals'
import { getProvisionalLineTokens } from '../src/parts/GetProvisionalLineTokens/GetProvisionalLineTokens.ts'

const line = 'const fooBar'
const tokens = ['const', 'Token Keyword', ' ', 'Token Whitespace', 'fooBar', 'Token Identifier']

test('getProvisionalLineTokens returns no tokens for a line without tokens', (): void => {
  expect(getProvisionalLineTokens(undefined, line, 'const fooBars')).toEqual([])
  expect(getProvisionalLineTokens([], line, 'const fooBars')).toEqual([])
})

test('getProvisionalLineTokens extends the token that text is typed at the end of', (): void => {
  expect(getProvisionalLineTokens(tokens, line, 'const fooBars')).toEqual([
    'const',
    'Token Keyword',
    ' ',
    'Token Whitespace',
    'fooBars',
    'Token Identifier',
  ])
})

test('getProvisionalLineTokens gives typed text the class of the token it is typed into', (): void => {
  expect(getProvisionalLineTokens(tokens, line, 'const fooBazBar')).toEqual([
    'const',
    'Token Keyword',
    ' ',
    'Token Whitespace',
    'fooBazBar',
    'Token Identifier',
  ])
})

test('getProvisionalLineTokens removes deleted text across tokens', (): void => {
  expect(getProvisionalLineTokens(tokens, line, 'conBar')).toEqual(['con', 'Token Keyword', 'Bar', 'Token Identifier'])
})

test('getProvisionalLineTokens keeps the tokens for text typed at the start', (): void => {
  expect(getProvisionalLineTokens(tokens, line, '_const fooBar')).toEqual([
    '_const',
    'Token Keyword',
    ' ',
    'Token Whitespace',
    'fooBar',
    'Token Identifier',
  ])
})

test('getProvisionalLineTokens appends text typed after the last token', (): void => {
  expect(getProvisionalLineTokens(['ab', 'Token Text', ';', 'Token Punctuation'], 'ab;', 'ab;;')).toEqual([
    'ab',
    'Token Text',
    ';;',
    'Token Punctuation',
  ])
})

test('getProvisionalLineTokens returns no tokens when they do not match the old line', (): void => {
  expect(getProvisionalLineTokens(['ab', 'Token Text'], 'abc', 'abcd')).toEqual([])
})

test('getProvisionalLineTokens keeps the tokens of an emptied line empty', (): void => {
  expect(getProvisionalLineTokens(['a', 'Token Text'], 'a', '')).toEqual([])
})

test('getProvisionalLineTokens starts the next token with text typed after whitespace', (): void => {
  expect(getProvisionalLineTokens(tokens, line, 'const myFooBar')).toEqual([
    'const',
    'Token Keyword',
    ' ',
    'Token Whitespace',
    'myFooBar',
    'Token Identifier',
  ])
})

test('getProvisionalLineTokens extends whitespace with typed whitespace', (): void => {
  expect(getProvisionalLineTokens(tokens, line, 'const  fooBar')).toEqual([
    'const',
    'Token Keyword',
    '  ',
    'Token Whitespace',
    'fooBar',
    'Token Identifier',
  ])
})
