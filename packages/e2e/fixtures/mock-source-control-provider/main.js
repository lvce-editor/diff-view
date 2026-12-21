import { activate as activateExtensionApi, registerSourceControlProvider } from '@lvce-editor/api'

// Returns a version that names the requested file and version (HEAD or INDEX), so tests can check
// which file and version were asked for.
const main = async () => {
  await activateExtensionApi()
  registerSourceControlProvider({
    getChangedFiles() {
      return []
    },
    getFileBefore(file, ref) {
      if (ref === 'INDEX') {
        return `index version of ${file}`
      }
      return `head version of ${file}`
    },
    id: 'test-source-control',
    isActive() {
      return true
    },
  })
}

main().catch(console.error)
