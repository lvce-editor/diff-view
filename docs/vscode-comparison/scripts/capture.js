// Captures paired diff view screenshots (and optionally memory numbers) from
// Lvce Editor and VS Code using Playwright's Electron support.
//
// Run from a directory where `playwright` is installed, inside an isolated
// display, for example:
//
//   xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm \
//     node capture.js --editor lvce --exe <lvce> --repo <fixtures> --out <dir> --mode side
//
// Options:
//   --editor lvce|vscode   which application to drive
//   --exe PATH             Electron executable (lvce: usr/lib/lvce/lvce, vscode: code)
//   --repo PATH            fixture repository created by generate-fixtures.js
//   --out DIR              output directory for screenshots and results.json
//   --mode side|inline     diff layout to capture
//   --cases a,b            optional comma separated subset of fixture paths
//   --memory               measure process tree memory instead of screenshots;
//                          launches a fresh application for each case
//   --behaviors            run the interactive behavior scenarios (whitespace
//                          toggle, change navigation, narrow window, editing, ...)
//
// Every launch uses a fresh temporary profile (XDG_* directories and
// --user-data-dir), so the real user settings of either editor are not touched.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { parseArgs } from 'node:util'

const require = createRequire(join(process.cwd(), 'noop.js'))
const { _electron } = require('playwright')

const { values: options } = parseArgs({
  options: {
    behaviors: { type: 'boolean', default: false },
    cases: { type: 'string' },
    // Lvce only: comma-separated vertical click offsets (px) into the Source Control row
    'click-offsets': { type: 'string', default: '3,-5,-13,-19,25,-41,47,-63,69,-85' },
    editor: { type: 'string' },
    exe: { type: 'string' },
    memory: { type: 'boolean', default: false },
    mode: { type: 'string', default: 'side' },
    out: { type: 'string' },
    repo: { type: 'string' },
  },
})

const width = 1600
const height = 1000

const vscodeSettings = (mode) => ({
  // keep everything at its default except noise unrelated to the diff editor
  'chat.disableAIFeatures': true,
  'diffEditor.renderSideBySide': mode === 'side',
  'editor.accessibilitySupport': 'off',
  'extensions.autoCheckUpdates': false,
  'extensions.ignoreRecommendations': true,
  'git.autofetch': false,
  'javascript.validate.enable': false,
  'security.workspace.trust.enabled': false,
  'telemetry.telemetryLevel': 'off',
  'typescript.validate.enable': false,
  'update.mode': 'none',
  'workbench.secondarySideBar.defaultVisibility': 'hidden',
  'workbench.startupEditor': 'none',
  'workbench.tips.enabled': false,
})

const createProfile = (editor, mode) => {
  const root = mkdtempSync(join(tmpdir(), `diff-compare-${editor}-`))
  if (editor === 'vscode') {
    mkdirSync(join(root, 'user-data', 'User'), { recursive: true })
    writeFileSync(join(root, 'user-data', 'User', 'settings.json'), JSON.stringify(vscodeSettings(mode), null, 2))
  }
  return root
}

const launch = async (editor, mode) => {
  const root = createProfile(editor, mode)
  const env = {
    ...process.env,
    XDG_CACHE_HOME: join(root, 'cache'),
    XDG_CONFIG_HOME: join(root, 'config'),
    XDG_DATA_HOME: join(root, 'data'),
    XDG_STATE_HOME: join(root, 'state'),
  }
  delete env.ELECTRON_RUN_AS_NODE
  const args = ['--no-sandbox', `--user-data-dir=${join(root, 'user-data')}`]
  if (editor === 'vscode') {
    args.push(
      `--extensions-dir=${join(root, 'extensions')}`,
      '--skip-welcome',
      '--skip-release-notes',
      '--disable-workspace-trust',
      '--disable-telemetry',
      '--force-disable-user-env',
    )
  }
  args.push(options.repo)
  const app = await _electron.launch({ args, env, executablePath: options.exe, timeout: 120_000 })
  const page = await app.firstWindow()
  await app.evaluate(
    ({ BrowserWindow }, size) => {
      const window = BrowserWindow.getAllWindows()[0]
      window.unmaximize()
      window.setBounds({ height: size.height, width: size.width, x: 0, y: 0 })
    },
    { height, width },
  )
  await page.waitForTimeout(5000)
  return { app, page, root }
}

const close = async ({ app, root }) => {
  try {
    await Promise.race([app.close(), new Promise((resolve) => setTimeout(resolve, 15_000))])
  } finally {
    try {
      app.process().kill('SIGTERM')
    } catch {
      // already exited
    }
    rmSync(root, { force: true, recursive: true })
  }
}

// --- editor specific helpers ------------------------------------------------

const lvce = {
  // Lvce Editor v0.129.23 opens the wrong file when a second Source Control
  // row is clicked (the hit row drifts by one per click), so every case gets
  // a fresh application.
  relaunchPerCase: true,
  async openSourceControl(page) {
    await page.locator('.ActivityBarItem[title="Source Control"], .ActivityBarItem[aria-label="Source Control"]').first().click()
    await page.waitForTimeout(2500)
  },
  async openDiff(page, file) {
    // The Source Control view of Lvce Editor v0.129.23 maps click coordinates
    // to rows with a header height that does not match the rendered header,
    // so a click can open a neighbouring file. Click near the top of the row
    // and verify the opened tab; retry with other offsets when it is wrong.
    const row = page.locator(`.SourceControl .TreeItem[title="${file}"]`)
    for (const dy of options['click-offsets'].split(',').map(Number)) {
      const box = await row.boundingBox()
      const start = Date.now()
      await page.mouse.click(box.x + 80, box.y + dy)
      try {
        await page.locator('.DiffEditor .EditorRow').first().waitFor({ timeout: 8000 })
      } catch {
        continue
      }
      const tabs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('[class*="MainTab"]'), (tab) => tab.textContent || '').filter((text) => text.includes('(Working Tree)')),
      )
      if (tabs.some((text) => text.startsWith(`${file.split('/').pop()} (Working Tree)`))) {
        return Date.now() - start
      }
      await page.keyboard.press('Control+w')
      await page.waitForTimeout(800)
    }
    throw new Error(`could not open a diff for ${file}`)
  },
  async ensureMode(page, mode) {
    const toggle = page.locator('.DiffEditorModeToggle')
    if ((await toggle.count()) === 0) {
      return
    }
    const wanted = mode === 'side' ? 'Inline' : 'Side by side'
    if ((await toggle.textContent()) !== wanted) {
      await toggle.click()
      await page.waitForTimeout(1000)
    }
  },
  editorArea: '.Main',
  diffRoot: '.DiffEditor',
  rightLine: (page, index) => page.locator('.DiffEditorContentRight .EditorRow').nth(index),
  rightLineText: (page, index) => page.locator('.DiffEditorContentRight .EditorRow').nth(index).textContent(),
  async toggleWhitespace(page) {
    await page.locator('.DiffEditorWhitespaceToggle').click()
  },
  async collapseUnchanged() {
    return false
  },
  async scrollToLine(page, line) {
    // no "go to line" in the diff view: scroll with the mouse wheel (row height 20px)
    const box = await page.locator('.DiffEditor').boundingBox()
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
    let remaining = (line - 1) * 20
    while (remaining > 0) {
      const step = Math.min(5000, remaining)
      await page.mouse.wheel(0, step)
      await page.waitForTimeout(100)
      remaining -= step
    }
    await page.waitForTimeout(2000)
  },
  async scroll(page, deltaY) {
    const box = await page.locator('.DiffEditor').boundingBox()
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
    await page.mouse.wheel(0, deltaY)
    await page.waitForTimeout(1000)
  },
  async closeEditor(page) {
    await page.keyboard.press('Control+w')
    await page.waitForTimeout(500)
  },
}

const vscode = {
  async openSourceControl(page) {
    await page.keyboard.press('Control+Shift+G')
    await page.waitForTimeout(2500)
    // collapse the Graph section so that every changed file is visible
    const graph = page.locator('.pane-header', { hasText: 'Graph' })
    if ((await graph.count()) > 0 && (await graph.first().getAttribute('aria-expanded')) === 'true') {
      await graph.first().locator('.title').first().click()
      await page.waitForTimeout(500)
    }
  },
  async openDiff(page, file) {
    await page
      .locator('.scm-view .monaco-list-row', { hasText: basename(file) })
      .first()
      .click()
    await page
      .locator('.monaco-diff-editor .editor.modified .view-line, .monaco-diff-editor .editor.original .view-line')
      .first()
      .waitFor({ timeout: 30_000 })
  },
  async ensureMode() {
    // configured through diffEditor.renderSideBySide in the profile settings
  },
  editorArea: '.part.editor',
  diffRoot: '.monaco-diff-editor',
  rightLine: (page, index) => page.locator('.monaco-diff-editor .editor.modified .view-line').nth(index),
  // Monaco does not keep .view-line elements in line order after an edit,
  // so read the text of the nth line by its vertical position.
  async rightLineText(page, index) {
    return page.evaluate((index) => {
      const lines = [...document.querySelectorAll('.monaco-diff-editor .editor.modified .view-line')]
      lines.sort((a, b) => Number.parseFloat(a.style.top) - Number.parseFloat(b.style.top))
      return lines[index] ? lines[index].textContent : null
    }, index)
  },
  async toggleWhitespace(page) {
    await page.locator('.editor-actions .action-label[aria-label*="Whitespace"]').first().click()
  },
  async collapseUnchanged(page) {
    await page.locator('.editor-actions .action-label[aria-label*="Unchanged"]').first().click()
    return true
  },
  async scrollToLine(page, line) {
    // the modified editor has focus after opening the diff
    await page.keyboard.press('Control+g')
    await page.waitForTimeout(500)
    await page.keyboard.type(String(line))
    await page.keyboard.press('Enter')
    await page.waitForTimeout(2000)
  },
  async scroll(page, deltaY) {
    const box = await page.locator('.monaco-diff-editor').first().boundingBox()
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
    await page.mouse.wheel(0, deltaY)
    await page.waitForTimeout(1000)
  },
  async closeEditor(page) {
    await page.keyboard.press('Control+w')
    await page.waitForTimeout(500)
  },
}

// --- memory -----------------------------------------------------------------

const numericRe = /^\d+$/

const getDescendants = (rootPid) => {
  const children = new Map()
  for (const entry of readdirSync('/proc')) {
    if (!numericRe.test(entry)) {
      continue
    }
    try {
      const stat = readFileSync(`/proc/${entry}/stat`, 'utf8')
      const ppid = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1])
      if (!children.has(ppid)) {
        children.set(ppid, [])
      }
      children.get(ppid).push(Number(entry))
    } catch {
      // process exited
    }
  }
  const result = []
  const stack = [rootPid]
  while (stack.length > 0) {
    const pid = stack.pop()
    result.push(pid)
    stack.push(...(children.get(pid) || []))
  }
  return result
}

const readRollup = (pid) => {
  try {
    const text = readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8')
    const get = (key) => Number(new RegExp(`^${key}:\\s+(\\d+) kB`, 'm').exec(text)?.[1] || 0)
    return { pid, pss: get('Pss'), rss: get('Rss') }
  } catch {
    return undefined
  }
}

const measureMemory = (rootPid) => {
  const processes = getDescendants(rootPid).map(readRollup).filter(Boolean)
  const sum = (key) => processes.reduce((total, p) => total + p[key], 0)
  return { processCount: processes.length, processes, pssKiB: sum('pss'), rssKiB: sum('rss') }
}

const forceGc = (pid) => {
  // best effort: nothing portable is available for every renderer, so we only
  // wait for the application to become idle
  void pid
}

// --- main -------------------------------------------------------------------

const allCases = () =>
  execFileSync('git', ['status', '--porcelain'], { cwd: options.repo, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3))
    .sort()

const slug = (file) => file.replaceAll('/', '__')

const captureCase = async (driver, page, file) => {
  const result = { file }
  try {
    const start = Date.now()
    try {
      const elapsed = await driver.openDiff(page, file)
      result.firstRowMs = typeof elapsed === 'number' ? elapsed : Date.now() - start
      result.diffEditor = true
    } catch {
      // for example a deleted file: keep whatever the editor shows instead
      result.diffEditor = false
    }
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(2000)
    await page.screenshot({ path: join(options.out, 'full', `${slug(file)}.png`) })
    const area = page.locator(driver.editorArea).first()
    await area.screenshot({ path: join(options.out, 'editor', `${slug(file)}.png`) })
    if (result.diffEditor && (file.startsWith('medium/') || file.startsWith('large/'))) {
      await driver.scroll(page, 1500)
      await area.screenshot({ path: join(options.out, 'editor', `${slug(file)}--scrolled.png`) })
    }
    result.ok = true
  } catch (error) {
    result.ok = false
    result.error = String(error && error.message ? error.message : error).split('\n')[0]
    await page.screenshot({ path: join(options.out, 'full', `${slug(file)}--error.png`) }).catch(() => {})
  }
  console.log(JSON.stringify(result))
  return result
}

const captureScreenshots = async (driver, cases) => {
  const results = []
  if (driver.relaunchPerCase) {
    for (const file of cases) {
      const session = await launch(options.editor, options.mode)
      try {
        await driver.openSourceControl(session.page)
        results.push(await captureCase(driver, session.page, file))
      } finally {
        await close(session)
      }
    }
    return results
  }
  const session = await launch(options.editor, options.mode)
  try {
    await driver.openSourceControl(session.page)
    await session.page.screenshot({ path: join(options.out, 'full', '_source-control.png') })
    for (const file of cases) {
      results.push(await captureCase(driver, session.page, file))
      await driver.closeEditor(session.page)
    }
  } finally {
    await close(session)
  }
  return results
}

const captureMemory = async (driver, cases) => {
  const results = []
  for (const file of cases) {
    const session = await launch(options.editor, options.mode)
    const { app, page } = session
    const pid = app.process().pid
    const result = { file }
    try {
      await driver.openSourceControl(page)
      await page.waitForTimeout(3000)
      result.baseline = measureMemory(pid)
      const start = Date.now()
      const elapsed = await driver.openDiff(page, file)
      result.firstRowMs = typeof elapsed === 'number' ? elapsed : Date.now() - start
      await driver.ensureMode(page, options.mode)
      await page.waitForTimeout(5000)
      result.afterOpen = measureMemory(pid)
      for (let i = 0; i < 20; i++) {
        await driver.scroll(page, 4000)
      }
      await page.waitForTimeout(3000)
      result.afterScroll = measureMemory(pid)
      forceGc(pid)
      result.ok = true
    } catch (error) {
      result.ok = false
      result.error = String(error && error.message ? error.message : error).split('\n')[0]
    } finally {
      await close(session)
    }
    const summary = (m) => (m ? `${Math.round(m.pssKiB / 1024)} MiB PSS / ${m.processCount} processes` : '-')
    console.log(
      `${file}: baseline ${summary(result.baseline)}, open ${summary(result.afterOpen)}, scrolled ${summary(result.afterScroll)}, first row ${result.firstRowMs} ms`,
    )
    results.push(result)
  }
  return results
}

const behaviors = {
  async whitespace(driver, page, shot) {
    await driver.openDiff(page, 'edge/whitespace-only.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    await shot('1-default')
    await driver.toggleWhitespace(page)
    await page.waitForTimeout(1500)
    await shot('2-toggled')
  },
  async navigation(driver, page, shot) {
    await driver.openDiff(page, 'medium/service.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    await shot('1-open')
    await driver.rightLine(page, 2).click()
    await page.keyboard.press('F7')
    await page.waitForTimeout(800)
    await page.keyboard.press('F7')
    await page.waitForTimeout(1200)
    await shot('2-after-f7-twice')
    await page.keyboard.press('Alt+F5')
    await page.waitForTimeout(1200)
    await shot('3-after-alt-f5')
  },
  async collapse(driver, page, shot) {
    await driver.openDiff(page, 'medium/service.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    if (await driver.collapseUnchanged(page)) {
      await page.waitForTimeout(1500)
      await shot('1-collapsed')
    }
  },
  async narrow(driver, page, shot, app) {
    await driver.openDiff(page, 'small/greeter.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    await app.evaluate(({ BrowserWindow }) => {
      BrowserWindow.getAllWindows()[0].setBounds({ height: 1000, width: 760, x: 0, y: 0 })
    })
    await page.waitForTimeout(2500)
    await shot('1-760px-wide')
  },
  async edit(driver, page, shot, _app, note) {
    await driver.openDiff(page, 'small/greeter.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    // type the same text at 100ms and 20ms per key into a new line after line 2
    for (const [step, delay] of [
      ['1-typed-100ms-per-key', 100],
      ['2-typed-20ms-per-key', 20],
    ]) {
      await driver.rightLine(page, 1).click()
      await page.keyboard.press('End')
      await page.keyboard.press('Enter')
      await page.keyboard.type('export const added = 42', { delay })
      await page.waitForTimeout(2000)
      note(step, await driver.rightLineText(page, 2))
      await shot(step)
    }
  },
  async search(driver, page, shot) {
    await driver.openDiff(page, 'medium/service.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    await driver.rightLine(page, 2).click()
    await page.keyboard.press('Control+f')
    await page.waitForTimeout(800)
    await page.keyboard.type('weight * 2', { delay: 20 })
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1500)
    await shot('1-find-weight-2')
  },
  async truncation(driver, page, shot) {
    // large/huge.ts is 669,932 bytes; the LVCE git extension truncates
    // `git show HEAD:<file>` output after 500,000 characters (line ~22,434)
    await driver.openDiff(page, 'large/huge.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(2000)
    await driver.scrollToLine(page, 22_540)
    await shot('1-around-line-22540')
  },
  async contextmenu(driver, page, shot) {
    await driver.openDiff(page, 'small/greeter.ts')
    await driver.ensureMode(page, options.mode)
    await page.waitForTimeout(1500)
    await driver.rightLine(page, 3).click({ button: 'right' })
    await page.waitForTimeout(1500)
    await shot('1-context-menu')
  },
}

const runBehaviors = async (driver) => {
  const names = options.cases ? options.cases.split(',') : Object.keys(behaviors)
  const results = []
  for (const name of names) {
    const session = await launch(options.editor, options.mode)
    const { app, page } = session
    const result = { behavior: name }
    try {
      await driver.openSourceControl(page)
      const shot = (step) => page.screenshot({ path: join(options.out, 'behaviors', `${name}--${step}.png`) })
      const note = (key, value) => {
        result.notes = { ...result.notes, [key]: value }
      }
      await behaviors[name](driver, page, shot, app, note)
      result.ok = true
    } catch (error) {
      result.ok = false
      result.error = String(error && error.message ? error.message : error).split('\n')[0]
      await page.screenshot({ path: join(options.out, 'behaviors', `${name}--error.png`) }).catch(() => {})
    } finally {
      await close(session)
    }
    console.log(JSON.stringify(result))
    results.push(result)
  }
  return results
}

const main = async () => {
  const driver = options.editor === 'lvce' ? lvce : vscode
  mkdirSync(join(options.out, 'full'), { recursive: true })
  mkdirSync(join(options.out, 'editor'), { recursive: true })
  mkdirSync(join(options.out, 'behaviors'), { recursive: true })
  if (options.behaviors) {
    const results = await runBehaviors(driver)
    writeFileSync(join(options.out, 'behaviors.json'), JSON.stringify(results, null, 2) + '\n')
    return
  }
  const cases = options.cases ? options.cases.split(',') : allCases()
  const results = options.memory ? await captureMemory(driver, cases) : await captureScreenshots(driver, cases)
  writeFileSync(join(options.out, options.memory ? 'memory.json' : 'results.json'), JSON.stringify(results, null, 2) + '\n')
}

await main()
