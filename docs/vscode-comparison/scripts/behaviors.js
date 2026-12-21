// Interactive scenarios: the same steps in Lvce Editor and VS Code, with a
// screenshot after each step and notes (what the editor shows, where the
// cursor is, what is on the clipboard, what changed on disk, ...).
//
// Most steps use VS Code's keybindings and toolbar actions, so the result in
// Lvce Editor shows what happens when a VS Code user does the same thing.
//
//   xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm \
//     node behaviors.js --editor lvce --exe <lvce> --repos <fixtures> --out <dir> [--cases a,b]
/* eslint-disable regex/hoist-regex -- page.evaluate callbacks are serialized into the page, so they can't use module-level constants */
import { execFileSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { drivers } from './lib/drivers.js'
import { close, launch, setWindowSize } from './lib/launch.js'

const { values: options } = parseArgs({
  options: {
    cases: { type: 'string' },
    editor: { type: 'string' },
    exe: { type: 'string' },
    out: { type: 'string' },
    repos: { type: 'string' },
  },
})

const d = drivers[options.editor]
const isVscode = options.editor === 'vscode'

// --- generic UI helpers ----------------------------------------------------------

const ui = {
  // labels of the actions in the editor title toolbar of the active diff
  async actionLabels(page) {
    return page.evaluate((isVscode) => {
      const items = isVscode
        ? document.querySelectorAll('.part.editor .editor-group-container.active .editor-actions .action-label')
        : document.querySelectorAll('.EditorGroupActions [title], .EditorGroupActions [aria-label]')
      return Array.from(items, (el) => el.getAttribute('aria-label') || el.getAttribute('title') || '').filter(Boolean)
    }, isVscode)
  },
  async clickAction(page, pattern) {
    const labels = await this.actionLabels(page)
    const label = labels.find((l) => new RegExp(pattern, 'i').test(l))
    if (!label) {
      return undefined
    }
    const selector = isVscode
      ? `.part.editor .editor-group-container.active .editor-actions .action-label[aria-label="${label.replaceAll('"', '\\"')}"]`
      : `.EditorGroupActions [title="${label.replaceAll('"', '\\"')}"]`
    await page.locator(selector).first().click()
    await page.waitForTimeout(1200)
    return label
  },
  // visible entries of an open context menu (VS Code renders menus in a shadow root,
  // which Playwright locators pierce)
  async menuItems(page) {
    const vscodeItems = await page.locator('.monaco-menu .action-item').evaluateAll((items) =>
      items.map((el) => {
        if (el.querySelector('.action-label.separator') || el.classList.contains('separator')) {
          return '---'
        }
        const label = el.querySelector('.action-label')?.textContent.trim() || ''
        const key = el.querySelector('.keybinding')?.textContent.trim()
        return `${el.classList.contains('disabled') ? '(disabled) ' : ''}${label}${key ? `  [${key}]` : ''}`
      }),
    )
    if (vscodeItems.length > 0) {
      return vscodeItems
    }
    return page
      .locator('.Menu .MenuItem, .ContextMenu .MenuItem, [role="menu"] [role="menuitem"], .MenuItemSeparator')
      .evaluateAll((items) => items.map((el) => (el.classList.contains('MenuItemSeparator') ? '---' : el.textContent.trim())))
  },
  // entries of the command palette after typing `text`
  async paletteEntries(page, text) {
    await page.keyboard.press('Control+Shift+P')
    await page.waitForTimeout(800)
    await page.keyboard.type(text, { delay: 30 })
    await page.waitForTimeout(1500)
    const entries = await page.evaluate(() => {
      const vscodeEntries = Array.from(
        document.querySelectorAll('.quick-input-widget .monaco-list-row'),
        (row) => row.getAttribute('aria-label') || row.textContent.trim(),
      )
      const lvceEntries = Array.from(document.querySelectorAll('.QuickPick .QuickPickItem, .QuickPickItem'), (row) => row.textContent.trim())
      return vscodeEntries.length > 0 ? vscodeEntries : lvceEntries
    })
    return entries
  },
  async runCommand(page, text) {
    const entries = await this.paletteEntries(page, text)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1200)
    return entries
  },
  async focused(page) {
    return page.evaluate(() => {
      const el = document.activeElement
      if (!el) {
        return ''
      }
      const cls = typeof el.className === 'string' ? el.className : ''
      return `${el.tagName.toLowerCase()}${cls ? '.' + cls.trim().split(/\s+/).slice(0, 3).join('.') : ''}${el.getAttribute('aria-label') ? ` [${el.getAttribute('aria-label').slice(0, 80)}]` : ''}`
    })
  },
  // line and column of the primary cursor on the modified side
  async cursor(page) {
    if (isVscode) {
      return page.evaluate(() => {
        const status = Array.from(document.querySelectorAll('.statusbar-item'), (el) => el.textContent.trim()).find((t) => /^Ln \d+, Col \d+/.test(t))
        return status || ''
      })
    }
    return page.evaluate(() => {
      const status = Array.from(document.querySelectorAll('.StatusBarItem'), (el) => el.textContent.trim()).find((t) => /Ln \d+/.test(t))
      if (status) {
        return status
      }
      // no line/column in the status bar: find the gutter row at the height of the caret
      const cursor = document.querySelector('.DiffEditor .EditorCursor')
      if (!cursor) {
        return 'no cursor'
      }
      const rect = cursor.getBoundingClientRect()
      const inline = document.querySelector('.DiffEditor.InlineDiffEditor')
      const numbers = inline
        ? Array.from(document.querySelectorAll('.DiffEditor .DiffEditorGutter > .DiffEditorLineNumberRow'), (el) => ({
            el,
            n: el.querySelectorAll('.DiffEditorLineNumberColumn')[1]?.textContent.trim(),
          }))
        : Array.from(document.querySelectorAll('.DiffEditor .DiffEditorContentRight .DiffEditorGutter > .DiffEditorLineNumber'), (el) => ({
            el,
            n: el.textContent.replace(/\D/g, ''),
          }))
      const hit = numbers.find(({ el }) => Math.abs(el.getBoundingClientRect().top - rect.top) < 4)
      const visible = rect.height > 0 && rect.top > 0
      return `Ln ${hit && hit.n ? hit.n : '?'} (caret ${visible ? 'visible' : 'hidden'})`
    })
  },
  async clipboard(app) {
    return app.evaluate(({ clipboard }) => clipboard.readText())
  },
  async setClipboard(app, text) {
    await app.evaluate(({ clipboard }, text) => clipboard.writeText(text), text)
  },
  async tabs(page) {
    return page.evaluate(
      (isVscode) =>
        Array.from(
          document.querySelectorAll(isVscode ? '.part.editor .tab' : '.MainTab'),
          (t) =>
            `${t.textContent.trim()}${t.getAttribute('title') ? ` {title: ${t.getAttribute('title').slice(0, 120)}}` : ''}${t.classList.contains('dirty') || t.classList.contains('MainTabModified') || t.className.includes('Dirty') ? ' (dirty)' : ''}`,
        ),
      isVscode,
    )
  },
  async scrollPositions(page) {
    return page.evaluate((isVscode) => {
      if (isVscode) {
        const top = (sel) => {
          const lines = Array.from(
            document.querySelectorAll(`.part.editor .monaco-diff-editor ${sel} .margin-view-overlays .line-numbers`),
            (el) => ({ n: Number(el.textContent), top: el.getBoundingClientRect().top }),
          ).filter((x) => x.n)
          const editor = document.querySelector(`.part.editor .monaco-diff-editor ${sel}`)
          if (!editor || lines.length === 0) {
            return null
          }
          const editorTop = editor.getBoundingClientRect().top
          const visible = lines.filter((x) => x.top >= editorTop - 2).sort((a, b) => a.top - b.top)
          return visible[0]?.n ?? null
        }
        const scrollLeft = (sel) => {
          const el = document.querySelector(`.part.editor .monaco-diff-editor ${sel} .lines-content`)
          return el ? -Number.parseFloat(el.style.left || '0') : null
        }
        return {
          leftFirstLine: top('.editor.original'),
          leftScrollX: scrollLeft('.editor.original'),
          rightFirstLine: top('.editor.modified'),
          rightScrollX: scrollLeft('.editor.modified'),
        }
      }
      const first = (pane) => {
        const root = document.querySelector(`.DiffEditor ${pane}`)
        if (!root) {
          return null
        }
        const top = root.getBoundingClientRect().top
        const lines = Array.from(root.querySelectorAll('.DiffEditorGutter > .DiffEditorLineNumber'), (el) => ({
          n: Number(el.textContent.replace(/\D/g, '')),
          top: el.getBoundingClientRect().top,
        }))
          .filter((x) => x.n && x.top >= top - 2)
          .sort((a, b) => a.top - b.top)
        return lines[0]?.n ?? null
      }
      const scrollX = (pane) => {
        const rows = document.querySelector(`.DiffEditor ${pane} .DiffEditorRows`)
        if (!rows) {
          return null
        }
        const transform = getComputedStyle(rows).transform
        const match = /matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([-\d.]+)/.exec(transform)
        return rows.scrollLeft || (match ? -Number(match[1]) : 0)
      }
      return {
        leftFirstLine: first('.DiffEditorContentLeft'),
        leftScrollX: scrollX('.DiffEditorContentLeft'),
        rightFirstLine: first('.DiffEditorContentRight'),
        rightScrollX: scrollX('.DiffEditorContentRight'),
      }
    }, isVscode)
  },
  // height of one rendered row and the font used
  async typography(page) {
    return page.evaluate((isVscode) => {
      const row = isVscode
        ? document.querySelector('.part.editor .monaco-diff-editor .editor.modified .view-line')
        : document.querySelector('.DiffEditor .DiffEditorRows .EditorRow')
      if (!row) {
        return null
      }
      const style = getComputedStyle(row)
      return {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        letterSpacing: style.letterSpacing,
        lineHeight: style.lineHeight,
        rowHeight: row.getBoundingClientRect().height,
      }
    }, isVscode)
  },
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })

// --- scenarios -------------------------------------------------------------------
// Each scenario: { repo, fixture, mode?, copyRepo?, settings?, run(ctx) }.
// The diff of `fixture` is opened from Source Control before run() starts.

const scenarios = {
  'open-default': {
    fixture: 'edge/many-hunks.ts',
    repo: 'edge',
    async run({ note, page, shot }) {
      note('mode', await d.getMode(page))
      note('first visible line', await d.firstVisibleLine(page))
      note('focused element', await ui.focused(page))
      note('cursor', await ui.cursor(page))
      note('tabs', await ui.tabs(page))
      note('toolbar actions', await ui.actionLabels(page))
      await shot('1-opened')
    },
  },
  'reveal-first-change': {
    fixture: 'edge/change-at-end.ts',
    repo: 'edge',
    async run({ note, page, shot }) {
      note('first visible line (change is at line 1950)', await d.firstVisibleLine(page))
      await shot('1-opened')
    },
  },
  'toolbar-more-actions': {
    fixture: 'small/greeter.ts',
    repo: 'files',
    async run({ note, page, shot }) {
      note('toolbar actions', await ui.actionLabels(page))
      const more = isVscode
        ? page.locator('.part.editor .editor-group-container.active .editor-actions .codicon-toolbar-more').first()
        : page.locator('.EditorGroupActions [title*="More"]').first()
      if ((await more.count()) > 0) {
        await more.click()
        await page.waitForTimeout(1000)
        note('more actions menu', await ui.menuItems(page))
      } else {
        note('more actions menu', 'no "More Actions" button')
      }
      await shot('1-more-actions')
    },
  },
  'command-palette-diff': {
    fixture: 'small/greeter.ts',
    repo: 'files',
    async run({ note, page, shot }) {
      note('commands matching "diff"', await ui.paletteEntries(page, 'diff'))
      await shot('1-diff-commands')
      await page.keyboard.press('Escape')
      await page.waitForTimeout(500)
      note('commands matching "compare"', await ui.paletteEntries(page, 'compare'))
      await page.keyboard.press('Escape')
      await page.waitForTimeout(500)
      note('commands matching "change"', await ui.paletteEntries(page, 'change'))
      await shot('2-change-commands')
    },
  },
  'layout-toggle': {
    fixture: 'small/greeter.ts',
    repo: 'files',
    async run({ note, page, session, shot }) {
      note('mode at open', await d.getMode(page))
      await shot('1-open')
      if (isVscode) {
        // VS Code: "Toggle Inline View" from the More Actions menu
        await page.locator('.part.editor .editor-group-container.active .editor-actions .codicon-toolbar-more').first().click()
        await page.waitForTimeout(800)
        const item = page.locator('.monaco-menu .action-item', { hasText: 'Inline View' }).first()
        if ((await item.count()) > 0) {
          await item.click()
        } else {
          await page.keyboard.press('Escape')
          await d.setMode(page, 'inline', session)
        }
      } else {
        await ui.clickAction(page, 'inline|side by side')
      }
      await page.waitForTimeout(1500)
      note('mode after toggle', await d.getMode(page))
      await shot('2-toggled')
    },
  },
  responsive: {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ app, note, page, shot }) {
      for (const w of [1200, 1000, 900, 760, 600, 1600]) {
        await setWindowSize(app, { height: 1000, width: w })
        await page.waitForTimeout(2000)
        const box = await page.locator(d.diffRoot).first().boundingBox()
        note(`window ${w}px`, { diffWidth: box ? Math.round(box.width) : null, mode: await d.getMode(page) })
        if (w === 760 || w === 1600) {
          await shot(`${w}px`)
        }
      }
    },
  },
  'navigate-alt-f5': {
    fixture: 'edge/many-hunks.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      // the changes are at lines 10, 30, 50, ... 290
      await d.clickModifiedRow(page, 0)
      await page.waitForTimeout(500)
      note('start', { cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      for (let i = 1; i <= 3; i++) {
        await page.keyboard.press('Alt+F5')
        await page.waitForTimeout(700)
        note(`after Alt+F5 x${i}`, { cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      }
      await shot('1-after-alt-f5-x3')
      await page.keyboard.press('Shift+Alt+F5')
      await page.waitForTimeout(700)
      note('after Shift+Alt+F5', { cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Alt+F5')
        await page.waitForTimeout(300)
      }
      note('after 14 more Alt+F5 (past the last change)', { cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      await shot('2-past-last-change')
    },
  },
  'navigate-toolbar': {
    fixture: 'edge/many-hunks.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      for (let i = 1; i <= 3; i++) {
        const label = await ui.clickAction(page, 'next (change|difference)')
        note(`click next change x${i}`, { action: label || 'no such action', cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      }
      const label = await ui.clickAction(page, 'previous (change|difference)')
      note('click previous change', { action: label || 'no such action', cursor: await ui.cursor(page), first: await d.firstVisibleLine(page) })
      await shot('1-after-toolbar-navigation')
    },
  },
  'accessible-diff-viewer': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 0)
      await page.keyboard.press('F7')
      await page.waitForTimeout(1500)
      note('focused after F7', await ui.focused(page))
      note(
        'accessible diff viewer text',
        await page.evaluate(
          () => document.querySelector('.diff-review, .accessible-diff-viewer, [class*="AccessibleDiff"]')?.textContent.slice(0, 400) || 'none',
        ),
      )
      await shot('1-after-f7')
      await page.keyboard.press('F7')
      await page.waitForTimeout(800)
      await shot('2-after-f7-twice')
    },
  },
  'collapse-unchanged': {
    fixture: 'edge/many-hunks.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, session, shot }) {
      const label = isVscode ? await ui.clickAction(page, 'unchanged') : await ui.clickAction(page, 'collapse|unchanged')
      note('action', label || 'no such action')
      if (isVscode && !label) {
        await d.setMode(page, 'side', session, { 'diffEditor.hideUnchangedRegions.enabled': true })
      }
      await page.waitForTimeout(1500)
      const hidden = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            '.diff-hidden-lines .center, .DiffEditor [class*="Collapsed"], .DiffEditor [class*="Unchanged"], .DiffEditor [class*="HiddenLines"]',
          ),
          (el) => el.textContent.trim(),
        ).filter(Boolean),
      )
      note('hidden region labels', hidden.slice(0, 6))
      note('hidden region count', hidden.length)
      await shot('1-collapsed')
      // expand the first hidden region
      const expand = isVscode
        ? page.locator('.diff-hidden-lines .center a, .diff-hidden-lines .center .codicon').first()
        : page
            .locator(
              '.DiffEditor [class*="Collapsed"] button, .DiffEditor [class*="Unchanged"] button, .DiffEditor [class*="Collapsed"], .DiffEditor [class*="HiddenLines"]',
            )
            .first()
      if ((await expand.count()) > 0) {
        await expand.click()
        await page.waitForTimeout(1200)
        note(
          'after clicking the first hidden region',
          await page.evaluate(() =>
            Array.from(
              document.querySelectorAll(
                '.diff-hidden-lines .center, .DiffEditor [class*="Collapsed"], .DiffEditor [class*="Unchanged"], .DiffEditor [class*="HiddenLines"]',
              ),
              (el) => el.textContent.trim(),
            )
              .filter(Boolean)
              .slice(0, 4),
          ),
        )
        await shot('2-expanded-first')
      }
    },
  },
  whitespace: {
    fixture: 'edge/reindent.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      note('toolbar actions', await ui.actionLabels(page))
      await shot('1-default')
      const label = await ui.clickAction(page, 'whitespace')
      note('action', label || 'no such action')
      await page.waitForTimeout(1200)
      await shot('2-toggled')
    },
  },
  'swap-sides': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      let label = await ui.clickAction(page, 'swap')
      if (!label) {
        const entries = await ui.runCommand(page, 'swap')
        label = `command palette: ${JSON.stringify(entries.slice(0, 5))}`
      }
      note('action', label)
      await page.waitForTimeout(1200)
      note('tabs', await ui.tabs(page))
      await shot('1-swapped')
    },
  },
  'open-file': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      const label = await ui.clickAction(page, 'open file')
      note('action', label || 'no such action')
      await page.waitForTimeout(1500)
      note('tabs', await ui.tabs(page))
      await shot('1-after-open-file')
    },
  },
  'hunk-actions-hover': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      // hover the first changed line of the modified side
      const target = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-overlays .line-insert').first()
        : page.locator('.DiffEditorContentRight .EditorRow.Insertion').first()
      const box = await target.boundingBox()
      if (box) {
        await page.mouse.move(box.x + 30, box.y + box.height / 2)
        await page.waitForTimeout(1200)
      }
      const buttons = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            '.part.editor .monaco-diff-editor .gutter .action-label, .part.editor .monaco-diff-editor .gutterItem .action-label, .part.editor .monaco-diff-editor [class*="revert"], .DiffEditor button',
          ),
        ]
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => el.getAttribute('aria-label') || el.getAttribute('title') || el.className)
          .slice(0, 10),
      )
      note('visible buttons near the change', buttons)
      await shot('1-hover-first-change')
    },
  },
  'revert-block': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, repoDir, shot }) {
      const before = git(repoDir, 'diff', '--numstat')
      const target = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-overlays .line-insert').first()
        : page.locator('.DiffEditorContentRight .EditorRow.Insertion').first()
      const box = await target.boundingBox()
      await page.mouse.move(box.x + 30, box.y + box.height / 2)
      await page.waitForTimeout(1000)
      const revert = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .codicon-arrow-left, .part.editor .monaco-diff-editor [aria-label*="Revert"]').first()
        : page.locator('.DiffEditorRevertBlock').first()
      if ((await revert.count()) > 0 && (await revert.isVisible())) {
        await revert.click()
        await page.waitForTimeout(1500)
        note('clicked', 'revert block')
      } else {
        note('clicked', 'no visible revert button')
      }
      note('git diff --numstat before', before.trim())
      note('git diff --numstat after (working tree is saved?)', git(repoDir, 'diff', '--numstat').trim())
      note('tabs', await ui.tabs(page))
      await shot('1-after-revert')
    },
  },
  'stage-block': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, repoDir, shot }) {
      const target = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-overlays .line-insert').first()
        : page.locator('.DiffEditorContentRight .EditorRow.Insertion').first()
      const box = await target.boundingBox()
      await page.mouse.move(box.x + 30, box.y + box.height / 2)
      await page.waitForTimeout(1000)
      const stage = isVscode
        ? page
            .locator('.part.editor .monaco-diff-editor [aria-label*="Stage"], .part.editor .monaco-diff-editor .action-label:has-text("Stage")')
            .first()
        : page.locator('.DiffEditorStageBlock').first()
      if ((await stage.count()) > 0 && (await stage.isVisible())) {
        await stage.click()
        await page.waitForTimeout(2000)
        note('clicked', 'stage block')
      } else {
        note('clicked', 'no visible stage button')
      }
      note('git diff --cached --numstat after', git(repoDir, 'diff', '--cached', '--numstat').trim())
      await shot('1-after-stage')
    },
  },
  'edit-typing': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, repoDir, shot }) {
      await d.clickModifiedRow(page, 1)
      await page.keyboard.press('End')
      await page.keyboard.press('Enter')
      await page.keyboard.type('export const added = 42', { delay: 40 })
      await page.waitForTimeout(1500)
      const visible = await d.collectVisible(page)
      note(
        'modified side lines 1-4 after typing',
        (visible.right || visible.inline || []).slice(0, 4).map((r) => `${r.line ?? r.newLine} ${r.type} ${r.text}`),
      )
      note('tabs (dirty?)', await ui.tabs(page))
      await shot('1-typed')
      await page.keyboard.press('Control+z')
      await page.waitForTimeout(800)
      const afterUndo = await d.collectVisible(page)
      note(
        'lines 1-4 after one Ctrl+Z',
        (afterUndo.right || afterUndo.inline || []).slice(0, 4).map((r) => `${r.line ?? r.newLine} ${r.type} ${r.text}`),
      )
      await page.keyboard.press('Control+Shift+z')
      await page.waitForTimeout(500)
      await page.keyboard.press('Control+s')
      await page.waitForTimeout(1500)
      note('line 3 of the file on disk after Ctrl+S', readFileSync(join(repoDir, 'small/greeter.ts'), 'utf8').split('\n')[2])
      note('tabs after save', await ui.tabs(page))
      await shot('2-saved')
    },
  },
  'typing-speed': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    // types 40 characters at the end of a different unchanged line for each speed
    // and reads the line back: how many keystrokes arrive
    async run({ note, page, shot }) {
      const text = 'abcdefghijklmnopqrstuvwxyz0123456789ABCD'
      const lines = [
        [100, "import { formatName } from './format.ts'"],
        [50, 'export interface Greeting {'],
        [20, '  readonly name: string'],
        [5, '  readonly language: string'],
      ]
      for (const [delay, original] of lines) {
        const row = isVscode
          ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-line', { hasText: original }).first()
          : page.locator('.DiffEditorContentRight .DiffEditorRows .EditorRow', { hasText: original }).first()
        await row.click()
        await page.waitForTimeout(300)
        await page.keyboard.press('End')
        await page.keyboard.type(text, { delay })
        await page.waitForTimeout(2000)
        const visible = await d.collectVisible(page)
        const found = (visible.right || visible.inline || []).find((r) => r.text.startsWith(original))
        const typed = found ? found.text.slice(original.length) : '(line not found)'
        note(`${delay} ms per key`, `${typed.length} of ${text.length} characters arrived: ${typed}`)
      }
      await shot('1-after-typing')
    },
  },
  'edit-original-side': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      const target = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.original .view-line').first()
        : page.locator('.DiffEditorContentLeft .EditorRow').first()
      await target.click()
      await page.keyboard.type('xyz', { delay: 40 })
      await page.waitForTimeout(1200)
      note(
        'first original line after typing "xyz"',
        await page.evaluate((isVscode) => {
          if (isVscode) {
            const lines = [...document.querySelectorAll('.part.editor .monaco-diff-editor .editor.original .view-line')].toSorted(
              (a, b) => Number.parseFloat(a.style.top) - Number.parseFloat(b.style.top),
            )
            return lines[0]?.textContent
          }
          return document.querySelector('.DiffEditorContentLeft .EditorRow')?.textContent
        }, isVscode),
      )
      note(
        'read-only message',
        await page.evaluate(
          () => document.querySelector('.monaco-editor-overlaymessage, .EditorMessage, [class*="ReadOnly"]')?.textContent.trim() || 'none',
        ),
      )
      await shot('1-typed-in-original')
    },
  },
  find: {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 2)
      await page.keyboard.press('Control+f')
      await page.waitForTimeout(800)
      await page.keyboard.type('weight * 2', { delay: 30 })
      await page.waitForTimeout(1200)
      const count = () =>
        page.evaluate(
          () =>
            document
              .querySelector(
                '.find-widget .matchesCount, .DiffEditor [class*="SearchCount"], .DiffEditor [class*="MatchCount"], [class*="FindWidget"] [class*="Count"]',
              )
              ?.textContent.trim() || 'no match count',
        )
      note('match count', await count())
      note('first visible line', await d.firstVisibleLine(page))
      await shot('1-find')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(800)
      await page.keyboard.press('Enter')
      await page.waitForTimeout(800)
      note('after Enter x2', { count: await count(), first: await d.firstVisibleLine(page) })
      await shot('2-next-match')
      await page.keyboard.press('Escape')
      await page.waitForTimeout(800)
      note('focused after Escape', await ui.focused(page))
      // find in the original side: the text only exists there
      const original = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.original .view-line').nth(3)
        : page.locator('.DiffEditorContentLeft .EditorRow').nth(3)
      await original.click()
      await page.keyboard.press('Control+f')
      await page.waitForTimeout(600)
      await page.keyboard.press('Control+a')
      await page.keyboard.type('computeScore97', { delay: 30 })
      await page.waitForTimeout(1200)
      note('search for text that only exists in the original', await count())
      await shot('3-find-original-only')
    },
  },
  'go-to-line': {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 0)
      await page.keyboard.press('Control+g')
      await page.waitForTimeout(800)
      await page.keyboard.type('250', { delay: 50 })
      await page.keyboard.press('Enter')
      await page.waitForTimeout(1500)
      note('first visible line after Ctrl+G 250', await d.firstVisibleLine(page))
      note('cursor', await ui.cursor(page))
      await shot('1-after-go-to-line')
    },
  },
  'copy-inline': {
    fixture: 'small/greeter.ts',
    mode: 'inline',
    repo: 'files',
    async run({ app, note, page, shot }) {
      await ui.setClipboard(app, 'clipboard-unchanged')
      // select from the first row to the 18th row with the mouse (crosses deleted rows)
      const rows = isVscode ? '.part.editor .monaco-diff-editor .editor.modified .view-line' : '.DiffEditorRows .EditorRow'
      const first = await page.locator(rows).first().boundingBox()
      await page.mouse.move(first.x + 2, first.y + first.height / 2)
      await page.mouse.down()
      await page.mouse.move(first.x + 2, first.y + first.height * 17.5, { steps: 10 })
      await page.mouse.up()
      await page.waitForTimeout(500)
      await page.keyboard.press('Control+c')
      await page.waitForTimeout(500)
      note('clipboard after drag-select and Ctrl+C', await ui.clipboard(app))
      await shot('1-selection')
      await page.keyboard.press('Control+a')
      await page.keyboard.press('Control+c')
      await page.waitForTimeout(500)
      note('clipboard after Ctrl+A, Ctrl+C (first 200 chars)', (await ui.clipboard(app)).slice(0, 200))
    },
  },
  'copy-side': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ app, note, page, shot }) {
      await ui.setClipboard(app, 'clipboard-unchanged')
      const left = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.original .view-line').first()
        : page.locator('.DiffEditorContentLeft .EditorRow').first()
      await left.click()
      await page.keyboard.press('Control+a')
      await page.keyboard.press('Control+c')
      await page.waitForTimeout(500)
      note('clipboard after Ctrl+A, Ctrl+C in the original side (first 120 chars)', (await ui.clipboard(app)).slice(0, 120))
      await shot('1-select-all-original')
    },
  },
  'context-menu': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 3, { button: 'right' })
      await page.waitForTimeout(1200)
      note('modified side menu', await ui.menuItems(page))
      await shot('1-modified-side')
      await page.keyboard.press('Escape')
      await page.waitForTimeout(500)
      const left = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.original .view-line').nth(3)
        : page.locator('.DiffEditorContentLeft .EditorRow').nth(3)
      await left.click({ button: 'right' })
      await page.waitForTimeout(1200)
      note('original side menu', await ui.menuItems(page))
      await shot('2-original-side')
    },
  },
  'word-wrap': {
    fixture: 'edge/long-lines.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 0)
      await page.keyboard.press('Alt+z')
      await page.waitForTimeout(1500)
      const heights = await page.evaluate((isVscode) => {
        const rows = isVscode
          ? document.querySelectorAll('.part.editor .monaco-diff-editor .editor.modified .view-line')
          : document.querySelectorAll('.DiffEditorContentRight .EditorRow')
        const all = Array.from(rows, (r) => Math.round(r.getBoundingClientRect().height))
        return { renderedRows: all.length, tallestRow: Math.max(...all) }
      }, isVscode)
      note('after Alt+Z: rendered rows and tallest row in px (a wrapped line is taller, or split into more rows)', heights)
      await shot('1-after-alt-z')
    },
  },
  'keyboard-scroll': {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 0)
      await page.keyboard.press('Control+End')
      await page.waitForTimeout(1000)
      note('after Ctrl+End', { cursor: await ui.cursor(page), scroll: await ui.scrollPositions(page) })
      await shot('1-ctrl-end')
      await page.keyboard.press('PageUp')
      await page.waitForTimeout(800)
      note('after PageUp', { cursor: await ui.cursor(page), scroll: await ui.scrollPositions(page) })
      await page.keyboard.press('Control+Home')
      await page.waitForTimeout(800)
      note('after Ctrl+Home', { cursor: await ui.cursor(page), scroll: await ui.scrollPositions(page) })
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('ArrowDown')
      }
      await page.waitForTimeout(500)
      note('after 12x ArrowDown', { cursor: await ui.cursor(page) })
      await shot('2-arrow-down')
    },
  },
  'inline-caret': {
    fixture: 'small/greeter.ts',
    mode: 'inline',
    repo: 'files',
    async run({ note, page, shot }) {
      const first = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-line', { hasText: 'import { formatName' }).first()
        : page.locator('.DiffEditorRows .EditorRow', { hasText: 'import { formatName' }).first()
      await first.click()
      await page.keyboard.press('Home')
      await page.waitForTimeout(300)
      const steps = [await ui.cursor(page)]
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('ArrowDown')
        await page.waitForTimeout(120)
        steps.push(await ui.cursor(page))
      }
      note('cursor at line 1, then after each ArrowDown in inline mode', steps)
      await shot('1-after-arrow-down')
    },
  },
  'scroll-sync': {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      const left = await page
        .locator(isVscode ? '.part.editor .monaco-diff-editor .editor.original' : '.DiffEditorContentLeft')
        .first()
        .boundingBox()
      await page.mouse.move(left.x + left.width / 2, left.y + left.height / 2)
      await page.mouse.wheel(0, 3000)
      await page.waitForTimeout(1200)
      note('after wheel over the original side', await ui.scrollPositions(page))
      await shot('1-wheel-left')
    },
  },
  'horizontal-scroll': {
    fixture: 'edge/long-lines.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      const right = await page
        .locator(isVscode ? '.part.editor .monaco-diff-editor .editor.modified' : '.DiffEditorContentRight')
        .first()
        .boundingBox()
      await page.mouse.move(right.x + right.width / 2, right.y + 60)
      await page.mouse.wheel(600, 0)
      await page.waitForTimeout(1200)
      note('after horizontal wheel over the modified side', await ui.scrollPositions(page))
      await shot('1-horizontal')
    },
  },
  'sash-resize': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      const sash = page.locator(isVscode ? '.part.editor .monaco-diff-editor .monaco-sash.vertical' : '.DiffEditor .SashVertical').first()
      const box = await sash.boundingBox()
      const diff = await page.locator(d.diffRoot).first().boundingBox()
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + 200)
        await page.mouse.down()
        await page.mouse.move(diff.x + diff.width * 0.3, box.y + 200, { steps: 10 })
        await page.mouse.up()
        await page.waitForTimeout(800)
      }
      const after = await sash.boundingBox()
      note('sash x before/after (diff width)', {
        after: after && Math.round(after.x - diff.x),
        before: box && Math.round(box.x - diff.x),
        width: Math.round(diff.width),
      })
      await shot('1-resized')
      if (after) {
        await page.mouse.dblclick(after.x + after.width / 2, after.y + 200)
        await page.waitForTimeout(800)
        const reset = await sash.boundingBox()
        note('sash x after double click', reset && Math.round(reset.x - diff.x))
      }
    },
  },
  'overview-ruler-click': {
    fixture: 'edge/change-at-end.ts',
    mode: 'side',
    repo: 'edge',
    async run({ note, page, shot }) {
      for (let i = 0; i < 4; i++) {
        await d.scroll(page, -100_000)
      }
      note('first visible line before', await d.firstVisibleLine(page))
      // click the scroll bar at 97.5% of its height, where the change marker for line 1950 of 2000 is
      const diff = await page.locator(d.diffRoot).first().boundingBox()
      await page.mouse.click(diff.x + diff.width - 6, diff.y + diff.height * 0.975)
      await page.waitForTimeout(1200)
      note('first visible line after clicking the scroll bar at the change marker', await d.firstVisibleLine(page))
      await shot('1-after-click')
    },
  },
  'theme-high-contrast': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    settings: isVscode ? { 'workbench.colorTheme': 'Default High Contrast' } : { 'workbench.colorTheme': 'high-contrast' },
    async run({ shot }) {
      await shot('1-high-contrast')
    },
  },
  'font-settings': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    settings: { 'editor.fontSize': 18, 'editor.lineHeight': 28 },
    async run({ note, page, shot }) {
      note('typography with editor.fontSize 18 and editor.lineHeight 28', await ui.typography(page))
      await shot('1-font-18-line-28')
    },
  },
  'diff-settings': {
    fixture: 'edge/long-lines.ts',
    mode: 'side',
    repo: 'edge',
    settings: { 'diffEditor.renderIndicators': false, 'diffEditor.wordWrap': 'on' },
    async run({ shot }) {
      await shot('1-no-indicators-word-wrap-on')
    },
  },
  'external-change': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, repoDir, shot }) {
      appendFileSync(join(repoDir, 'small/greeter.ts'), 'export const appendedOnDisk = true\n')
      await page.waitForTimeout(4000)
      const text = await page.evaluate(() => document.body.innerText.includes('appendedOnDisk'))
      note('diff shows the line appended on disk after 4 s', text)
      await shot('1-after-external-change')
    },
  },
  'stage-file-while-open': {
    copyRepo: true,
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, repoDir, shot }) {
      git(repoDir, 'add', 'small/greeter.ts')
      await page.waitForTimeout(4000)
      note('tabs after `git add` from outside', await ui.tabs(page))
      const visible = await d.collectVisible(page)
      note(
        'changed rows still shown',
        [...(visible.left || []), ...(visible.right || []), ...(visible.inline || [])].filter((r) => r.type !== 'equal').length,
      )
      await shot('1-after-git-add')
    },
  },
  'reopen-restore': {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, session, shot, testCase }) {
      if (isVscode) {
        await d.setMode(page, 'inline', session)
      } else {
        await ui.clickAction(page, 'inline')
      }
      await d.scroll(page, 2000)
      note('before closing', { first: await d.firstVisibleLine(page), mode: await d.getMode(page) })
      await d.closeEditor(page)
      await d.openDiff(page, testCase.fixture, { group: 'Changes' })
      await page.waitForTimeout(1500)
      note('after reopening', { first: await d.firstVisibleLine(page), mode: await d.getMode(page) })
      await shot('1-reopened')
    },
  },
  'selection-highlight': {
    fixture: 'medium/service.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      // double click the word "scaled" on a modified line
      const row = isVscode
        ? page.locator('.part.editor .monaco-diff-editor .editor.modified .view-line', { hasText: 'const scaled' }).first()
        : page.locator('.DiffEditorContentRight .EditorRow', { hasText: 'const scaled' }).first()
      const box = await row.boundingBox()
      const textOffset = await row.evaluate((el) => {
        const range = document.createRange()
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        let node
        while ((node = walker.nextNode())) {
          const index = node.textContent.indexOf('scaled')
          if (index !== -1) {
            range.setStart(node, index)
            range.setEnd(node, index + 3)
            const rect = range.getBoundingClientRect()
            return rect.right
          }
        }
        return null
      })
      await page.mouse.dblclick(textOffset || box.x + 100, box.y + box.height / 2)
      await page.waitForTimeout(1200)
      note(
        'highlighted occurrences of the selected word',
        await page.evaluate(
          () =>
            document.querySelectorAll(
              '.part.editor .monaco-diff-editor .selectionHighlight, .part.editor .monaco-diff-editor .wordHighlight, .DiffEditor [class*="SelectionHighlight"], .DiffEditor [class*="WordHighlight"]',
            ).length,
        ),
      )
      note(
        'selection on the modified side',
        await page.evaluate(
          () =>
            document.querySelectorAll(
              '.part.editor .monaco-diff-editor .editor.modified .selected-text, .DiffEditor .EditorSelection, .DiffEditor [class*="Selection"] > div',
            ).length,
        ),
      )
      await shot('1-double-click-word')
    },
  },
  accessibility: {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page }) {
      await d.clickModifiedRow(page, 9)
      await page.waitForTimeout(500)
      note('focused element', await ui.focused(page))
      note(
        'ARIA roles and labels in the diff',
        await page.evaluate((selector) => {
          const root = document.querySelector(selector)
          if (!root) {
            return []
          }
          const seen = new Set()
          for (const el of [root, ...root.querySelectorAll('[role], [aria-label], [aria-live], textarea')]) {
            const label = `${el.tagName.toLowerCase()} role=${el.getAttribute('role') || '-'} aria-label=${(el.getAttribute('aria-label') || '-').slice(0, 60)}`
            seen.add(label)
          }
          return [...seen].slice(0, 25)
        }, d.diffRoot),
      )
    },
  },
  'multi-cursor': {
    fixture: 'small/greeter.ts',
    mode: 'side',
    repo: 'files',
    async run({ note, page, shot }) {
      await d.clickModifiedRow(page, 0)
      await page.keyboard.press('Home')
      // "Add Cursor Below" is Shift+Alt+Down in VS Code on Linux
      await page.keyboard.press('Shift+Alt+ArrowDown')
      await page.keyboard.press('Shift+Alt+ArrowDown')
      await page.keyboard.type('// ', { delay: 40 })
      await page.waitForTimeout(1000)
      const visible = await d.collectVisible(page)
      note(
        'first 3 modified lines after Shift+Alt+Down x2 and typing "// "',
        (visible.right || visible.inline || []).slice(0, 3).map((r) => r.text),
      )
      await shot('1-multi-cursor')
    },
  },
}

// --- runner ----------------------------------------------------------------------

const slug = (text) => text.replaceAll('/', '__')

const main = async () => {
  mkdirSync(join(options.out, 'behaviors'), { recursive: true })
  const names = options.cases ? options.cases.split(',') : Object.keys(scenarios)
  const results = []
  for (const name of names) {
    const scenario = scenarios[name]
    let repoDir = join(options.repos, scenario.repo)
    let tempDir
    if (scenario.copyRepo) {
      tempDir = mkdtempSync(join(tmpdir(), 'diff-compare-repo-'))
      cpSync(repoDir, join(tempDir, scenario.repo), { recursive: true })
      repoDir = join(tempDir, scenario.repo)
    }
    const session = await launch({ editor: options.editor, exe: options.exe, repo: repoDir, settings: scenario.settings || {} })
    const { app, page } = session
    const result = { behavior: name, fixture: scenario.fixture, notes: {} }
    const shot = (step) => page.screenshot({ path: join(options.out, 'behaviors', `${slug(name)}--${step}.png`) })
    const note = (key, value) => {
      result.notes[key] = value
    }
    try {
      await d.openSourceControl(page)
      const opened = await d.openDiff(page, scenario.fixture, { group: 'Changes' })
      result.opened = opened
      await page.waitForTimeout(1500)
      if (scenario.mode) {
        await d.setMode(page, scenario.mode, session)
        await page.waitForTimeout(800)
      }
      await scenario.run({ app, note, page, repoDir, session, shot, testCase: scenario })
      result.ok = true
    } catch (error) {
      result.ok = false
      result.error = String(error && error.message ? error.message : error).split('\n')[0]
      await page.screenshot({ path: join(options.out, 'behaviors', `${slug(name)}--error.png`) }).catch(() => {})
    } finally {
      await close(session)
      if (tempDir) {
        rmSync(tempDir, { force: true, recursive: true })
      }
    }
    console.log(JSON.stringify(result))
    results.push(result)
    writeFileSync(join(options.out, 'behaviors.json'), JSON.stringify(results, null, 2) + '\n')
  }
}

await main()
