const protocolRegex = /^([a-z-]+):\/\//

export const getProtocol = (uri: string): string => {
  if (!uri) {
    return 'file'
  }
  const match = protocolRegex.exec(uri)
  if (match) {
    return match[1]
  }
  return 'file'
}
