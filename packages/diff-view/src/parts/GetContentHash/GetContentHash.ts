const fnvOffsetBasis = 0x81_1c_9d_c5
const fnvPrime = 0x01_00_01_93

const hashString = (initialHash: number, value: string): number => {
  let hash = initialHash
  for (let index = 0; index < value.length; index++) {
    hash ^= value.codePointAt(index) ?? 0
    hash = Math.imul(hash, fnvPrime)
  }
  return hash
}

// FNV-1a over both sides, prefixed with their lengths. Used to tell whether a reopened diff still shows the same content.
export const getContentHash = (contentLeft: string, contentRight: string): string => {
  const hash = hashString(hashString(fnvOffsetBasis, contentLeft), contentRight)
  return `${contentLeft.length}:${contentRight.length}:${(hash >>> 0).toString(16)}`
}
