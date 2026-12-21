import { getLines } from '../GetLines/GetLines.ts'

// Rows render with `white-space: pre` and the default tab size.
const TabSize = 8

const cache = new Map<string, number>()
const MaxCacheSize = 4

const getColumnCount = (line: string): number => {
  if (!line.includes('\t')) {
    return line.length
  }
  let column = 0
  for (let index = 0; index < line.length; index++) {
    // Only tabs matter here, so UTF-16 code units are fine.
    column += line.codePointAt(index) === 9 ? TabSize - (column % TabSize) : 1
  }
  return column
}

const computeLongestLineColumnCount = (content: string): number => {
  let longest = 0
  // Typing changes the content on every key, so splitting natively (shared with rendering) is
  // much faster than looking at every character.
  for (const line of getLines(content)) {
    // A line with tabs can be wider than its length, but never wider than TabSize columns per character.
    if (line.length > longest || (line.length * TabSize > longest && line.includes('\t'))) {
      longest = Math.max(longest, getColumnCount(line))
    }
  }
  return longest
}

/**
Returns the visual column count of the longest line.
The result is cached because the scroll metrics are needed on every render.
*/
export const getLongestLineColumnCount = (content: string): number => {
  const cached = cache.get(content)
  if (cached !== undefined) {
    return cached
  }
  const result = computeLongestLineColumnCount(content)
  if (cache.size >= MaxCacheSize) {
    const oldestKey = cache.keys().next().value as string
    cache.delete(oldestKey)
  }
  cache.set(content, result)
  return result
}
