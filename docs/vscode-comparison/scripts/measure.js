// Memory and performance of the diff view in Lvce Editor and VS Code.
//
// For every fixture and run, a fresh application with an isolated profile:
//   1. opens Source Control and waits             -> memory "baseline"
//   2. opens the diff from Source Control          -> time to the first row, memory "open"
//      (side by side; Lvce Editor opens inline first, see the findings)
//   3. scrolls with the mouse wheel for 3 seconds  -> frame times, memory "scrolled"
//   4. types 10 characters in the middle of the file -> time from key press to DOM update
//   5. closes and reopens the diff 10 times, closes it -> memory "closed x10"
//
//   xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm \
//     node measure.js --editor lvce --exe <lvce> --repos <fixtures> --out <dir> [--runs 3]
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { drivers } from './lib/drivers.js'
import { close, launch } from './lib/launch.js'
import { measureMemory } from './lib/memory.js'

const { values: options } = parseArgs({
  options: {
    cases: { type: 'string', default: 'small/greeter.ts,medium/service.ts,large/renderer.ts,large/records.json,large/huge.ts' },
    editor: { type: 'string' },
    exe: { type: 'string' },
    out: { type: 'string' },
    repos: { type: 'string' },
    runs: { type: 'string', default: '3' },
  },
})

const d = drivers[options.editor]
const isVscode = options.editor === 'vscode'

const rowsSelector = isVscode
  ? '.part.editor .monaco-diff-editor .editor.modified .view-lines'
  : '.DiffEditor .DiffEditorContentRight .DiffEditorRows'

const measureScroll = async (page) => {
  // record the time of every animation frame while scrolling continuously
  await page.evaluate(() => {
    window.__frames = []
    const loop = (t) => {
      window.__frames.push(t)
      if (window.__frames.length < 2000 && !window.__stopFrames) {
        requestAnimationFrame(loop)
      }
    }
    window.__stopFrames = false
    requestAnimationFrame(loop)
  })
  const box = await page.locator(d.diffRoot).first().boundingBox()
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
  const end = Date.now() + 3000
  while (Date.now() < end) {
    await page.mouse.wheel(0, 120)
    await page.waitForTimeout(16)
  }
  await page.waitForTimeout(300)
  const frames = await page.evaluate(() => {
    window.__stopFrames = true
    return window.__frames
  })
  const deltas = frames.slice(1).map((t, i) => t - frames[i])
  const sorted = deltas.toSorted((a, b) => a - b)
  const percentile = (p) => (sorted.length > 0 ? Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] * 10) / 10 : null)
  const duration = frames.length > 1 ? frames.at(-1) - frames[0] : 0
  return {
    fps: duration > 0 ? Math.round(((frames.length - 1) / duration) * 1000) : null,
    framesOver50ms: deltas.filter((x) => x > 50).length,
    longestFrameMs: sorted.length > 0 ? Math.round(sorted.at(-1)) : null,
    p50FrameMs: percentile(0.5),
    p95FrameMs: percentile(0.95),
  }
}

const measureTyping = async (page) => {
  // click a row in the middle of the screen of the modified side, then type
  await d.clickModifiedRow(page, 12)
  await page.keyboard.press('End')
  await page.evaluate((selector) => {
    window.__mutations = []
    const target = document.querySelector(selector)
    if (!target) {
      return
    }
    new MutationObserver(() => window.__mutations.push(performance.now())).observe(target, { characterData: true, childList: true, subtree: true })
  }, rowsSelector)
  const latencies = []
  for (const char of 'abcdefghij') {
    const t0 = await page.evaluate(() => performance.now())
    await page.keyboard.press(char)
    await page.waitForTimeout(250)
    const first = await page.evaluate((t0) => window.__mutations.find((t) => t >= t0), t0)
    latencies.push(first === undefined ? null : Math.round((first - t0) * 10) / 10)
  }
  const valid = latencies.filter((x) => x !== null).sort((a, b) => a - b)
  return {
    latenciesMs: latencies,
    medianMs: valid.length > 0 ? valid[Math.floor(valid.length / 2)] : null,
    missed: latencies.filter((x) => x === null).length,
  }
}

const summarize = (m) => (m ? { pssMiB: Math.round(m.pssKiB / 1024), processCount: m.processCount } : null)

const main = async () => {
  mkdirSync(options.out, { recursive: true })
  const results = []
  for (const fixture of options.cases.split(',')) {
    for (let run = 1; run <= Number(options.runs); run++) {
      // typing changes the file in memory only, but use a copy anyway
      const temp = mkdtempSync(join(tmpdir(), 'diff-measure-repo-'))
      cpSync(join(options.repos, 'files'), join(temp, 'files'), { recursive: true })
      const session = await launch({ editor: options.editor, exe: options.exe, repo: join(temp, 'files') })
      const { app, page } = session
      const pid = app.process().pid
      const result = { fixture, run }
      try {
        await d.openSourceControl(page)
        await page.waitForTimeout(3000)
        result.baseline = measureMemory(pid)
        const opened = await d.openDiff(page, fixture, { group: 'Changes' })
        result.firstContentMs = opened.ms
        result.openedMode = await d.getMode(page)
        await d.setMode(page, 'side', session)
        await page.waitForTimeout(5000)
        result.open = measureMemory(pid)
        result.scroll = await measureScroll(page)
        await page.waitForTimeout(3000)
        result.scrolled = measureMemory(pid)
        result.typing = await measureTyping(page)
        // close without saving, then reopen and close the diff 10 times
        await page.keyboard.press('Control+w')
        await page.waitForTimeout(800)
        // a "save changes?" dialog may appear after typing: do not save
        const dontSave = page.locator('.monaco-dialog-box .monaco-button', { hasText: "Don't Save" })
        if (await dontSave.count()) {
          await dontSave.first().click()
          await page.waitForTimeout(500)
        }
        for (let i = 0; i < 10; i++) {
          await d.openDiff(page, fixture, { group: 'Changes' })
          await page.waitForTimeout(1000)
          await d.closeEditor(page)
          await page.waitForTimeout(500)
        }
        await page.waitForTimeout(5000)
        result.closedX10 = measureMemory(pid)
        result.ok = true
      } catch (error) {
        result.ok = false
        result.error = String(error && error.message ? error.message : error).split('\n')[0]
        await page.screenshot({ path: join(options.out, `error-${fixture.replaceAll('/', '__')}-${run}.png`) }).catch(() => {})
      } finally {
        await close(session)
        rmSync(temp, { force: true, recursive: true })
      }
      console.log(
        JSON.stringify({
          baseline: summarize(result.baseline),
          closedX10: summarize(result.closedX10),
          error: result.error,
          firstContentMs: result.firstContentMs,
          fixture,
          open: summarize(result.open),
          run,
          scroll: result.scroll,
          scrolled: summarize(result.scrolled),
          typing: result.typing && { medianMs: result.typing.medianMs, missed: result.typing.missed },
        }),
      )
      results.push(result)
      writeFileSync(join(options.out, 'measure.json'), JSON.stringify(results, null, 2) + '\n')
    }
  }
}

await main()
