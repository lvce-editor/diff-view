import { getLines } from '../GetLines/GetLines.ts'

export const getLineCount = (content: string): number => {
  return getLines(content).length
}
