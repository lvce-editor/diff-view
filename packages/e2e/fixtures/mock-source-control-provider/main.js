import { activate as activateExtensionApi, registerSourceControlProvider } from '@lvce-editor/api'

// Returns a HEAD version that names the requested file, so tests can check which file was asked for.
const main = async () => {
  await activateExtensionApi()
  registerSourceControlProvider({
    getChangedFiles() {
      return []
    },
    getFileBefore(file) {
      return `head version of ${file}`
    },
    id: 'test-source-control',
    isActive() {
      return true
    },
  })
}

main().catch(console.error)
