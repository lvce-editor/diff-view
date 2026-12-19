// Errors from file system providers and Node.js when a file is too large to read into a string, for example
// execa's maxBuffer error from `git show`, ERR_FS_FILE_TOO_LARGE and ERR_STRING_TOO_LONG.
const tooLargeErrorPattern = /too large|maxBuffer|was larger than|greater than 2 GiB|string longer than|ERR_FS_FILE_TOO_LARGE|ERR_STRING_TOO_LONG/i

export const isTooLargeErrorMessage = (message: string): boolean => {
  return tooLargeErrorPattern.test(message)
}
