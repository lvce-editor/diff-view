import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'

const getCommonPrefixLength = (a: string, b: string): number => {
  const max = Math.min(a.length, b.length)
  let index = 0
  while (index < max && a[index] === b[index]) {
    index++
  }
  return index
}

const getCommonSuffixLength = (a: string, b: string, max: number): number => {
  let index = 0
  while (index < max && a[a.length - 1 - index] === b[b.length - 1 - index]) {
    index++
  }
  return index
}

const getTokensLength = (tokens: TokenizedLine): number => {
  let length = 0
  for (let index = 0; index < tokens.length; index += 2) {
    length += (tokens[index] || '').length
  }
  return length
}

const isWhitespace = (char: string | undefined): boolean => {
  return char === ' ' || char === '\t'
}

/**
Highlights an edited line with the token classes of its previous version until the debounced
re-tokenization replaces them: unchanged text keeps its token and typed text takes the class of
the token it was typed into.
*/
export const getProvisionalLineTokens = (oldTokens: TokenizedLine | undefined, oldLine: string, newLine: string): TokenizedLine => {
  // Tokens that do not match the old line cannot be moved to the new line, so it is shown as plain text.
  if (!oldTokens || oldTokens.length === 0 || getTokensLength(oldTokens) !== oldLine.length) {
    return []
  }
  const prefixLength = getCommonPrefixLength(oldLine, newLine)
  const suffixLength = getCommonSuffixLength(oldLine, newLine, Math.min(oldLine.length, newLine.length) - prefixLength)
  const removedEnd = oldLine.length - suffixLength
  const insertedText = newLine.slice(prefixLength, newLine.length - suffixLength)
  const tokens: string[] = []
  const pushToken = (text: string, className: string): void => {
    if (!text) {
      return
    }
    if (tokens.length > 0 && tokens.at(-1) === className) {
      tokens[tokens.length - 2] += text
      return
    }
    tokens.push(text, className)
  }
  let offset = 0
  let inserted = false
  for (let index = 0; index < oldTokens.length; index += 2) {
    const text = oldTokens[index] || ''
    const className = oldTokens[index + 1] || ''
    const tokenStart = offset
    const tokenEnd = offset + text.length
    offset = tokenEnd
    pushToken(text.slice(0, Math.max(0, prefixLength - tokenStart)), className)
    // Text typed after whitespace starts the next token rather than extending the whitespace.
    const isLastToken = index + 2 >= oldTokens.length
    const startsNextToken = !isLastToken && tokenEnd === prefixLength && isWhitespace(text.at(-1)) && !isWhitespace(insertedText[0])
    if (!inserted && !startsNextToken && tokenEnd >= prefixLength) {
      pushToken(insertedText, className)
      inserted = true
    }
    pushToken(text.slice(Math.max(0, removedEnd - tokenStart)), className)
  }
  return tokens
}
