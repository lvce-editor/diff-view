import { activate as activateExtensionApi, registerCommand } from '@lvce-editor/api'

// Stands in for the Git extension: records the arguments of each git.stageRanges call.
// Tests may share one page, so reading the calls also clears them.
let calls = []

const main = async () => {
  await activateExtensionApi()
  registerCommand({
    execute(uri, ranges) {
      calls.push([uri, ranges])
    },
    id: 'git.stageRanges',
  })
  registerCommand({
    execute() {
      const result = calls
      calls = []
      return result
    },
    id: 'test.takeStageRangesCalls',
  })
}

main().catch(console.error)
