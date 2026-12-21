// Like git, content is binary when its first 8000 characters contain a NUL character.
const binaryDetectionLength = 8000

export const isBinaryContent = (content: string): boolean => {
  return content.slice(0, binaryDetectionLength).includes('\0')
}
