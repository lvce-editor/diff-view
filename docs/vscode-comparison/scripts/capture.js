// Captures every fixture diff in Lvce Editor or VS Code: screenshots in both
// layouts plus what the editor shows when the diff opens, and (with --extract)
// the line classification and character highlights of the whole diff, read
// back from the DOM by scrolling through it.
//
// Run from the scratch directory where `playwright` is installed, inside an
// isolated display:
//
//   xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm \
//     node capture.js --editor lvce --exe <lvce> --repos <fixtures> --out <dir> [--extract]
//
// Options:
//   --editor lvce|vscode   which application to drive
//   --exe PATH             Electron executable (lvce: usr/lib/lvce/lvce, vscode: code)
//   --repos DIR            directory created by generate-fixtures.js (contains files/ and edge/)
//   --out DIR              output directory for screenshots and results.json
//   --cases a,b            optional subset, as <repo>/<path>[#staged]
//   --extract              also read the whole diff back from the DOM (files up to --extract-max-lines)
//   --settings JSON        extra settings for the editor profile (for example a color theme)
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { drivers } from './lib/drivers.js'
import { close, launch } from './lib/launch.js'

const { values: options } = parseArgs({
  options: {
    cases: { type: 'string' },
    editor: { type: 'string' },
    exe: { type: 'string' },
    extract: { type: 'boolean', default: false },
    'extract-max-lines': { type: 'string', default: '2500' },
    out: { type: 'string' },
    repos: { type: 'string' },
    settings: { type: 'string', default: '{}' },
  },
})

const driver = drivers[options.editor]
const settings = JSON.parse(options.settings)

// --- cases ---------------------------------------------------------------------

// every changed file of both repositories; a file with staged and unstaged
// changes gives two cases (the Index diff and the Working Tree diff)
export const listCases = (reposDir) => {
  const cases = []
  for (const repo of ['files', 'edge']) {
    const status = execFileSync('git', ['status', '--porcelain'], { cwd: join(reposDir, repo), encoding: 'utf8' })
    for (const line of status.split('\n').filter(Boolean)) {
      const x = line[0]
      const y = line[1]
      const path = line.slice(3).split(' -> ').pop()
      if (x !== ' ' && x !== '?') {
        cases.push({ group: 'staged', id: `${repo}/${path}#staged`, path, repo, status: x })
      }
      if (y !== ' ') {
        cases.push({ group: 'changes', id: `${repo}/${path}`, path, repo, status: y })
      }
    }
  }
  return cases.sort((a, b) => a.id.localeCompare(b.id))
}

const slug = (id) => id.replaceAll('/', '__').replace('#', '--')

// --- extraction ----------------------------------------------------------------

const lineCount = (repo, path) => {
  try {
    return readFileSync(join(options.repos, repo, path), 'utf8').split('\n').length
  } catch {
    return 0
  }
}

// scroll from the top to the bottom of the diff, merging the rendered rows
const extractAll = async (page) => {
  const merged = { inline: new Map(), left: new Map(), right: new Map() }
  const add = (visible) => {
    for (const side of ['inline', 'left', 'right']) {
      for (const row of visible[side] || []) {
        const key = side === 'inline' ? `${row.oldLine}:${row.newLine}:${row.type}` : String(row.line)
        if (!merged[side].has(key)) {
          merged[side].set(key, row)
        }
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    await driver.scroll(page, -100_000)
  }
  let unchanged = 0
  let previousSize = -1
  for (let step = 0; step < 2000 && unchanged < 4; step++) {
    add(await driver.collectVisible(page))
    const size = merged.inline.size + merged.left.size + merged.right.size
    unchanged = size === previousSize ? unchanged + 1 : 0
    previousSize = size
    await driver.scroll(page, 600)
  }
  const toArray = (map, side) => [...map.values()].sort((a, b) => (side === 'inline' ? 0 : a.line - b.line))
  return { inline: toArray(merged.inline, 'inline'), left: toArray(merged.left, 'left'), right: toArray(merged.right, 'right') }
}

// --- capture -------------------------------------------------------------------

const captureCase = async (session, testCase) => {
  const { page } = session
  const result = { id: testCase.id }
  const shot = async (name) => {
    const path = join(options.out, 'editor', `${slug(testCase.id)}--${name}.png`)
    await page.locator(driver.editorArea).first().screenshot({ path })
  }
  try {
    const opened = await driver.openDiff(page, testCase.path, {
      group: testCase.group === 'staged' ? 'Staged Changes' : testCase.status === '?' ? 'Changes' : 'Changes',
      occurrence: testCase.group === 'staged' ? 0 : testCase.id.endsWith('edge/staged.ts') ? 1 : 0,
    })
    Object.assign(result, { firstContentMs: opened.ms, kind: opened.kind, tab: opened.tab })
    await page.waitForTimeout(1500)
    result.openedMode = await driver.getMode(page)
    result.openedFirstLine = await driver.firstVisibleLine(page)
    result.notices = await driver.notices(page)
    await page.screenshot({ path: join(options.out, 'full', `${slug(testCase.id)}--open.png`) })
    await shot('open')
    if (result.kind === 'diff') {
      const lines = lineCount(testCase.repo, testCase.path)
      result.modes = {}
      for (const mode of ['side', 'inline']) {
        const actual = await driver.setMode(page, mode, session)
        // layout screenshots start at the top of the file (the "open" screenshot shows where each editor starts)
        for (let i = 0; i < 4; i++) {
          await driver.scroll(page, -100_000)
        }
        await page.waitForTimeout(1000)
        const info = { actual, firstLine: await driver.firstVisibleLine(page), notices: await driver.notices(page) }
        await shot(mode)
        if (lines > 120) {
          await driver.scroll(page, 1500)
          await page.waitForTimeout(600)
          await shot(`${mode}-scrolled`)
          await driver.scroll(page, -1500)
        }
        if (options.extract && lines <= Number(options['extract-max-lines'])) {
          info.rows = await extractAll(page)
        }
        result.modes[mode] = info
      }
    }
    result.ok = true
  } catch (error) {
    result.ok = false
    result.error = String(error && error.message ? error.message : error).split('\n')[0]
    await page.screenshot({ path: join(options.out, 'full', `${slug(testCase.id)}--error.png`) }).catch(() => {})
  }
  console.log(
    JSON.stringify({
      ...result,
      modes: result.modes
        ? Object.fromEntries(Object.entries(result.modes).map(([k, v]) => [k, { ...v, rows: v.rows ? 'extracted' : undefined }]))
        : undefined,
    }),
  )
  return result
}

const main = async () => {
  for (const dir of ['full', 'editor']) {
    mkdirSync(join(options.out, dir), { recursive: true })
  }
  const all = listCases(options.repos)
  const wanted = options.cases ? new Set(options.cases.split(',')) : undefined
  const cases = wanted ? all.filter((c) => wanted.has(c.id)) : all
  const results = []
  const byRepo = Map.groupBy(cases, (c) => c.repo)
  for (const [repo, repoCases] of byRepo) {
    const repoDir = join(options.repos, repo)
    if (driver.relaunchPerCase) {
      for (const testCase of repoCases) {
        const session = await launch({ editor: options.editor, exe: options.exe, repo: repoDir, settings })
        try {
          await driver.openSourceControl(session.page)
          results.push(await captureCase(session, testCase))
        } finally {
          await close(session)
        }
      }
      continue
    }
    const session = await launch({ editor: options.editor, exe: options.exe, repo: repoDir, settings })
    try {
      await driver.openSourceControl(session.page)
      await session.page.screenshot({ path: join(options.out, 'full', `_source-control--${repo}.png`) })
      for (const testCase of repoCases) {
        results.push(await captureCase(session, testCase))
        await driver.closeEditor(session.page)
        // back to the default layout for the next case
        await driver.setMode(session.page, 'side', session)
      }
    } finally {
      await close(session)
    }
  }
  writeFileSync(join(options.out, 'results.json'), JSON.stringify(results, null, 2) + '\n')
}

await main()
