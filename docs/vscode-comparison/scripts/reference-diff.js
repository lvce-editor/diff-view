// Computes VS Code's diff for every text fixture with the diff algorithm VS Code
// uses (DefaultLinesDiffComputer from monaco-editor), with the options VS Code's
// diff editor uses by default, and again with whitespace shown.
//
// Run from a directory where `monaco-editor` is installed:
//
//   node reference-diff.js <out.json>
//
// The result is the reference that capture.js --extract results from Lvce Editor
// are compared with (see compare-diffs.js).
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { getFixtures } from './generate-fixtures.js'

const modulePath = join(process.cwd(), 'node_modules/monaco-editor/esm/vs/editor/common/diff/defaultLinesDiffComputer/defaultLinesDiffComputer.js')
const { DefaultLinesDiffComputer } = await import(pathToFileURL(modulePath).href)

// VS Code's text model strips a UTF-8 byte order mark, splits on \r\n, \r and \n, and
// always has at least one line (an added or deleted file is diffed against an empty model)
const bomRe = /^\ufeff/
const lineBreakRe = /\r\n|\r|\n/

const toLines = (text) => (text === undefined ? [''] : text.replace(bomRe, '').split(lineBreakRe))

const computer = new DefaultLinesDiffComputer()

const compute = (before, after, ignoreTrimWhitespace) => {
  const result = computer.computeDiff(toLines(before), toLines(after), {
    computeMoves: false,
    ignoreTrimWhitespace,
    maxComputationTimeMs: 5000,
  })
  return {
    hitTimeout: result.hitTimeout,
    changes: result.changes.map((change) => ({
      // line ranges are [start, endExclusive), 1-based
      original: [change.original.startLineNumber, change.original.endLineNumberExclusive],
      modified: [change.modified.startLineNumber, change.modified.endLineNumberExclusive],
      // character ranges, 1-based columns, [line, column] pairs
      inner: (change.innerChanges || []).map((inner) => ({
        original: [
          inner.originalRange.startLineNumber,
          inner.originalRange.startColumn,
          inner.originalRange.endLineNumber,
          inner.originalRange.endColumn,
        ],
        modified: [
          inner.modifiedRange.startLineNumber,
          inner.modifiedRange.startColumn,
          inner.modifiedRange.endLineNumber,
          inner.modifiedRange.endColumn,
        ],
      })),
    })),
  }
}

const main = () => {
  const out = process.argv[2]
  if (!out) {
    console.error('usage: node reference-diff.js <out.json>')
    process.exit(1)
  }
  const result = {}
  for (const [repo, fixtures] of Object.entries(getFixtures())) {
    for (const [path, fixture] of Object.entries(fixtures)) {
      if (Buffer.isBuffer(fixture.before) || Buffer.isBuffer(fixture.after)) {
        continue
      }
      const id = `${repo}/${path}`
      const add = (key, before, after) => {
        const start = performance.now()
        const defaults = compute(before, after, true)
        const elapsedMs = Math.round(performance.now() - start)
        result[key] = { after, before, defaults, elapsedMs, showWhitespace: compute(before, after, false) }
      }
      if (fixture.renamedFrom) {
        // a staged rename: the Index diff compares the old path in HEAD with the new path in the index
        add(`${id}#staged`, fixture.before, fixture.after)
      } else if (fixture.index === undefined) {
        add(id, fixture.before, fixture.after)
      } else {
        // staged and unstaged changes: Index = HEAD vs index, Working Tree = index vs working tree
        add(`${id}#staged`, fixture.before, fixture.index)
        add(id, fixture.index, fixture.after)
      }
    }
  }
  writeFileSync(out, JSON.stringify(result, null, 2) + '\n')
  console.log(`wrote ${Object.keys(result).length} reference diffs to ${out}`)
}

main()
