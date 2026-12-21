// Source control opens diffs with a short uri that names the version instead of
// embedding its content: scm://?provider=git&group=working-tree&ref=HEAD&root=/repo&file=src/a.ts
// The ref is HEAD for the last commit or INDEX for the staged version.

const sourceControlPrefix = 'scm://'

export const isSourceControlUri = (uri: string): boolean => {
  return uri.startsWith(sourceControlPrefix)
}

export interface SourceControlUri {
  readonly file: string
  readonly providerId: string
  readonly ref: string
}

export const parseSourceControlUri = (uri: string): SourceControlUri => {
  const queryIndex = uri.indexOf('?')
  const params = new URLSearchParams(queryIndex === -1 ? '' : uri.slice(queryIndex + 1))
  return {
    file: params.get('file') || '',
    providerId: params.get('provider') || '',
    ref: params.get('ref') || '',
  }
}
