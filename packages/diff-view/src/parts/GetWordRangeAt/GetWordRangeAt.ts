export interface WordRange {
  readonly end: number
  readonly start: number
}

const identifierCharacterPattern = /^[A-Za-z0-9_$]$/

const isIdentifierCharacter = (character: string | undefined): boolean => {
  return character !== undefined && identifierCharacterPattern.test(character)
}

// The identifier at a column. A column just after a word selects that word, as VS Code does.
export const getWordRangeAt = (text: string, column: number): WordRange | undefined => {
  let index: number
  if (isIdentifierCharacter(text[column])) {
    index = column
  } else if (isIdentifierCharacter(text[column - 1])) {
    index = column - 1
  } else {
    return undefined
  }
  let start = index
  while (start > 0 && isIdentifierCharacter(text[start - 1])) {
    start--
  }
  let end = index + 1
  while (end < text.length && isIdentifierCharacter(text[end])) {
    end++
  }
  return { end, start }
}
