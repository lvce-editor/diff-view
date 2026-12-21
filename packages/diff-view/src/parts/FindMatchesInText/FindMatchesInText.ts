import type { TextRange } from '../SearchMatch/SearchMatch.ts'

const RE_SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g

const escapeRegExp = (value: string): string => {
  return value.replaceAll(RE_SPECIAL_CHARACTERS, String.raw`\$&`)
}

// Like VS Code's default find: literal, case-insensitive and non-overlapping.
export const createSearchRegExp = (query: string): RegExp | undefined => {
  if (!query) {
    return undefined
  }
  return new RegExp(escapeRegExp(query), 'giu')
}

// Whole identifiers only, matched case-sensitively like VS Code's occurrence highlight. Identifier characters are [A-Za-z0-9_$].
export const createWordRegExp = (word: string): RegExp | undefined => {
  if (!word) {
    return undefined
  }
  return new RegExp(`(?<![A-Za-z0-9_$])${escapeRegExp(word)}(?![A-Za-z0-9_$])`, 'gu')
}

export const findMatchesInText = (text: string, regExp: RegExp | undefined): readonly TextRange[] => {
  if (!regExp || !text) {
    return []
  }
  const ranges: TextRange[] = []
  for (const match of text.matchAll(regExp)) {
    const start = match.index
    const end = start + match[0].length
    if (end > start) {
      ranges.push({ end, start })
    }
  }
  return ranges
}
