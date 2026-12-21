const isSingleEmptyLine = (lines: readonly string[]): boolean => {
  return lines.length === 1 && lines[0] === ''
}

// Like VS Code, an empty side (a single empty line) takes no part in line matching: when the other side
// differs, all lines of both sides form one change, so the empty side shows its one line as changed instead of
// matching it with an empty line of the other side.
export const isEmptySideDiff = (linesLeft: readonly string[], linesRight: readonly string[]): boolean => {
  if (isSingleEmptyLine(linesLeft) && isSingleEmptyLine(linesRight)) {
    return false
  }
  return isSingleEmptyLine(linesLeft) || isSingleEmptyLine(linesRight)
}
