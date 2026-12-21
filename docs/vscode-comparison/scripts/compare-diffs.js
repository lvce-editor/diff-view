// Compares the diff each editor rendered (capture.js --extract) with VS Code's
// diff algorithm (reference-diff.js).
//
//   node compare-diffs.js <reference.json> <vscode results.json> <lvce results.json> <out.json> [<out.md>]
//
// Per fixture and layout:
//   - which lines are marked deleted (original side) and inserted (modified side),
//     compared with the reference: missing (the reference marks it, the editor
//     does not) and extra (the editor marks it, the reference does not)
//   - character highlights on lines that both mark as changed, for hunks that
//     modify lines (pure insertions and deletions have no character highlights
//     in VS Code): the share of lines whose highlighted characters are identical
//
// The VS Code rows validate the reference: VS Code's rendering should match it.
import { readFileSync, writeFileSync } from 'node:fs'

const [referencePath, vscodePath, lvcePath, outPath, mdPath] = process.argv.slice(2)
const reference = JSON.parse(readFileSync(referencePath, 'utf8'))
const byId = (path) => Object.fromEntries(JSON.parse(readFileSync(path, 'utf8')).map((r) => [r.id, r]))
const editors = { lvce: byId(lvcePath), vscode: byId(vscodePath) }

const bomRe = /^\ufeff/
const lineBreakRe = /\r\n|\r|\n/

const toLines = (text) => (text === undefined ? [''] : text.replace(bomRe, '').split(lineBreakRe))

const lineSets = (diff) => {
  const deleted = new Set()
  const inserted = new Set()
  for (const change of diff.changes) {
    for (let l = change.original[0]; l < change.original[1]; l++) {
      deleted.add(l)
    }
    for (let l = change.modified[0]; l < change.modified[1]; l++) {
      inserted.add(l)
    }
  }
  return { deleted, inserted }
}

// changed character columns (0-based) per line, for modifying hunks only
const charSets = (diff, beforeLines, afterLines) => {
  const original = new Map()
  const modified = new Map()
  const addRange = (map, lines, [startLine, startCol, endLine, endCol]) => {
    for (let l = startLine; l <= endLine; l++) {
      const text = lines[l - 1] ?? ''
      const from = l === startLine ? startCol - 1 : 0
      const to = l === endLine ? endCol - 1 : text.length
      if (!map.has(l)) {
        map.set(l, new Set())
      }
      for (let c = from; c < to; c++) {
        map.get(l).add(c)
      }
    }
  }
  for (const change of diff.changes) {
    const isModification = change.original[1] > change.original[0] && change.modified[1] > change.modified[0]
    if (!isModification) {
      continue
    }
    for (const inner of change.inner) {
      addRange(original, beforeLines, inner.original)
      addRange(modified, afterLines, inner.modified)
    }
  }
  return { modified, original }
}

const rendered = (rows, mode) => {
  const deleted = new Set()
  const inserted = new Set()
  const charsOriginal = new Map()
  const charsModified = new Map()
  const textOriginal = new Map()
  const textModified = new Map()
  const toSet = (ranges) => {
    const set = new Set()
    for (const [from, to] of ranges || []) {
      for (let c = from; c < to; c++) {
        set.add(c)
      }
    }
    return set
  }
  if (mode === 'inline' && rows.inline && rows.inline.length > 0) {
    for (const row of rows.inline) {
      if (row.type === 'delete') {
        deleted.add(row.oldLine)
        charsOriginal.set(row.oldLine, toSet(row.changed))
        textOriginal.set(row.oldLine, row.text)
      } else if (row.type === 'insert') {
        inserted.add(row.newLine)
        charsModified.set(row.newLine, toSet(row.changed))
        textModified.set(row.newLine, row.text)
      }
    }
    return { charsModified, charsOriginal, deleted, inserted, textModified, textOriginal }
  }
  for (const row of rows.left || []) {
    if (row.type === 'delete') {
      deleted.add(row.line)
    }
    charsOriginal.set(row.line, toSet(row.changed))
    textOriginal.set(row.line, row.text)
  }
  for (const row of rows.right || []) {
    if (row.type === 'insert') {
      inserted.add(row.line)
    }
    charsModified.set(row.line, toSet(row.changed))
    textModified.set(row.line, row.text)
  }
  return { charsModified, charsOriginal, deleted, inserted, textModified, textOriginal }
}

const setDiff = (a, b) => [...a].filter((x) => !b.has(x)).sort((x, y) => x - y)
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))

const hunkCount = (deleted, inserted) => {
  // contiguous runs on either side, merged when they overlap as a block is hard
  // to define without alignment; report runs per side
  const runs = (set) => {
    const sorted = [...set].toSorted((a, b) => a - b)
    let count = 0
    for (let i = 0; i < sorted.length; i++) {
      if (i === 0 || sorted[i] !== sorted[i - 1] + 1) {
        count++
      }
    }
    return count
  }
  return { deletedRuns: runs(deleted), insertedRuns: runs(inserted) }
}

const compareChars = (expected, actualChars, actualText, lines, considered) => {
  let same = 0
  let total = 0
  const examples = []
  for (const [line, chars] of expected) {
    if (!considered.has(line)) {
      continue
    }
    const text = lines[line - 1] ?? ''
    // only compare when the rendered row shows exactly the line's text (tabs may be expanded)
    if (actualText.get(line) !== text) {
      continue
    }
    total++
    const actual = actualChars.get(line) || new Set()
    if (sameSet(chars, actual)) {
      same++
    } else if (examples.length < 3) {
      const show = (set) =>
        text
          .split('')
          .map((ch, i) => (set.has(i) ? `[${ch}]` : ch))
          .join('')
          .replaceAll('][', '')
      examples.push({ actual: show(actual), expected: show(chars), line })
    }
  }
  return { examples, same, total }
}

const results = []
for (const [id, ref] of Object.entries(reference)) {
  const beforeLines = toLines(ref.before)
  const afterLines = toLines(ref.after)
  const entry = { id, reference: {} }
  for (const variant of ['defaults', 'showWhitespace']) {
    const sets = lineSets(ref[variant])
    entry.reference[variant] = { changes: ref[variant].changes.length, deleted: sets.deleted.size, inserted: sets.inserted.size }
  }
  const refSets = lineSets(ref.defaults)
  const refSetsWs = lineSets(ref.showWhitespace)
  const refChars = charSets(ref.defaults, beforeLines, afterLines)
  for (const [editor, captures] of Object.entries(editors)) {
    const capture = captures[id]
    if (!capture || !capture.modes) {
      entry[editor] = { status: capture ? capture.kind || 'not captured' : 'not captured', tab: capture?.tab }
      continue
    }
    entry[editor] = { tab: capture.tab }
    for (const mode of ['side', 'inline']) {
      const info = capture.modes[mode]
      if (!info || !info.rows) {
        continue
      }
      if (info.actual !== mode) {
        entry[editor][mode] = { status: `layout ${info.actual}` }
        continue
      }
      const r = rendered(info.rows, mode)
      const vsDefaults = {
        extraDeleted: setDiff(r.deleted, refSets.deleted),
        extraInserted: setDiff(r.inserted, refSets.inserted),
        missingDeleted: setDiff(refSets.deleted, r.deleted),
        missingInserted: setDiff(refSets.inserted, r.inserted),
      }
      const matchesDefaults = Object.values(vsDefaults).every((x) => x.length === 0)
      const matchesWhitespace = sameSet(r.deleted, refSetsWs.deleted) && sameSet(r.inserted, refSetsWs.inserted)
      const bothDeleted = new Set([...r.deleted].filter((l) => refSets.deleted.has(l)))
      const bothInserted = new Set([...r.inserted].filter((l) => refSets.inserted.has(l)))
      const chars = {
        modified: compareChars(refChars.modified, r.charsModified, r.textModified, afterLines, bothInserted),
        original: compareChars(refChars.original, r.charsOriginal, r.textOriginal, beforeLines, bothDeleted),
      }
      entry[editor][mode] = {
        chars,
        deleted: r.deleted.size,
        inserted: r.inserted.size,
        matchesDefaults,
        matchesWhitespaceShown: matchesWhitespace,
        runs: hunkCount(r.deleted, r.inserted),
        ...vsDefaults,
      }
    }
  }
  results.push(entry)
}

writeFileSync(outPath, JSON.stringify(results, null, 2) + '\n')

// --- markdown summary ----------------------------------------------------------

const cell = (e) => {
  if (!e) {
    return '–'
  }
  if (e.status) {
    return e.status
  }
  if (e.matchesDefaults) {
    return '✓'
  }
  if (e.matchesWhitespaceShown) {
    return '✓ (as whitespace shown)'
  }
  const parts = []
  const n = (label, list) => list.length && parts.push(`${label}${list.length}`)
  n('−missing ', e.missingDeleted)
  n('+missing ', e.missingInserted)
  n('−extra ', e.extraDeleted)
  n('+extra ', e.extraInserted)
  return parts.join(', ')
}
const charCell = (e) => {
  if (!e || !e.chars) {
    return '–'
  }
  const same = e.chars.original.same + e.chars.modified.same
  const total = e.chars.original.total + e.chars.modified.total
  return total === 0 ? '–' : `${same}/${total}`
}
const lines = [
  '| Fixture | VS Code algorithm: hunks, −lines/+lines | VS Code rendered (side) | Lvce side by side | Lvce inline | Lvce char highlights identical (side) |',
  '| --- | --- | --- | --- | --- | --- |',
]
for (const entry of results) {
  const ref = entry.reference.defaults
  lines.push(
    `| \`${entry.id.replace(/^(files|edge)\//, '')}\` | ${ref.changes}, −${ref.deleted}/+${ref.inserted} | ${cell(entry.vscode?.side)} | ${cell(entry.lvce?.side)} | ${cell(entry.lvce?.inline)} | ${charCell(entry.lvce?.side)} |`,
  )
}
const md = lines.join('\n') + '\n'
if (mdPath) {
  writeFileSync(mdPath, md)
}
console.log(md)
