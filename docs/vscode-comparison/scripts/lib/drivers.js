// Editor specific helpers: how to open a diff from the Source Control view,
// switch layout, scroll, and read the rendered diff back from the DOM.
/* eslint-disable regex/hoist-regex -- page.evaluate callbacks are serialized into the page, so they can't use module-level constants */
import { basename, dirname } from 'node:path'
import { writeSettings } from './launch.js'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// --- Lvce Editor ---------------------------------------------------------------

export const lvce = {
  name: 'lvce',
  editorArea: '.Main',
  diffRoot: '.DiffEditor',
  // Source Control in Lvce Editor v0.130.0 mapped a click to the wrong row
  // (fixed in source-control-view#677, which the tested build includes).
  // openDiff still verifies the opened tab and retries with other click
  // offsets; set LVCE_RELAUNCH=1 to use a fresh application for every case.
  relaunchPerCase: process.env.LVCE_RELAUNCH === '1',
  clickOffsets: (process.env.LVCE_CLICK_OFFSETS || '0,-8,-16,8,-24,16,-32,-40,24,-48').split(',').map(Number),

  async openSourceControl(page) {
    await page.locator('.ActivityBarItem[title="Source Control"], .ActivityBarItem[aria-label="Source Control"]').first().click()
    await page.locator('.SourceControl .TreeItem').first().waitFor({ timeout: 20_000 })
    await page.waitForTimeout(1500)
  },

  async activeTabTitle(page) {
    return page.evaluate(() => {
      const tab = document.querySelector('.MainTabSelected .TabTitle') || document.querySelector('.MainTabSelected')
      return tab ? tab.textContent : ''
    })
  },

  async openDiff(page, file, { occurrence = 0 } = {}) {
    const name = basename(file)
    const row = page.locator(`.SourceControl .TreeItem[title="${file}"]`).nth(occurrence)
    const tabCount = () => page.locator('.MainTab').count()
    let lastTitle = ''
    for (const dy of this.clickOffsets) {
      const box = await row.boundingBox()
      if (!box) {
        throw new Error(`no Source Control row for ${file}`)
      }
      const countBefore = await tabCount()
      const start = Date.now()
      await page.mouse.click(box.x + 60, box.y + box.height / 2 + dy)
      // wait for a tab to open, then check that it is the right file
      let title = ''
      let opened = false
      const deadline = Date.now() + 8000
      while (Date.now() < deadline) {
        title = await this.activeTabTitle(page)
        opened = (await tabCount()) > countBefore
        if ((title && title !== lastTitle) || opened) {
          break
        }
        await sleep(50)
      }
      // a deleted file opens in a tab without a title (see the findings)
      if (title.startsWith(`${name} (`) || title === name || (opened && title === '')) {
        const kind = await this.waitForContent(page)
        return { kind, ms: Date.now() - start, tab: title }
      }
      lastTitle = title
      if (title) {
        await page.keyboard.press('Control+w')
        await page.waitForTimeout(600)
        lastTitle = await this.activeTabTitle(page)
      }
    }
    throw new Error(`could not open ${file} from Source Control (last tab: ${lastTitle})`)
  },

  async waitForContent(page) {
    const deadline = Date.now() + 15_000
    while (Date.now() < deadline) {
      const kind = await page.evaluate(() => {
        const diff = document.querySelector('.DiffEditor')
        if (diff && (diff.querySelector('.EditorRow') || diff.textContent.trim())) {
          return 'diff'
        }
        if (document.querySelector('.Main .Editor .EditorRow')) {
          return 'editor'
        }
        const container = document.querySelector('.Main .EditorContainer')
        if (container && container.textContent.trim()) {
          return 'other'
        }
        return ''
      })
      if (kind === 'diff' || kind === 'editor' || (kind === 'other' && Date.now() > deadline - 12_500)) {
        return kind
      }
      await sleep(30)
    }
    return 'empty'
  },

  async getMode(page) {
    return page.evaluate(() => {
      const root = document.querySelector('.DiffEditor')
      if (!root) {
        return undefined
      }
      return root.classList.contains('InlineDiffEditor') ? 'inline' : 'side'
    })
  },

  async setMode(page, mode) {
    const current = await this.getMode(page)
    if (!current || current === mode) {
      return current
    }
    await page.locator('.DiffEditorModeToggle').click()
    await page.waitForTimeout(1200)
    return this.getMode(page)
  },

  async scroll(page, deltaY, deltaX = 0) {
    const box = await page.locator('.DiffEditor').first().boundingBox()
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
    await page.mouse.wheel(deltaX, deltaY)
    await page.waitForTimeout(400)
  },

  // click on the text of the nth visible row of the modified side
  async clickModifiedRow(page, index, options = {}) {
    const mode = await this.getMode(page)
    const selector =
      mode === 'inline'
        ? '.DiffEditorRows .EditorRow:not(.Deletion)'
        : '.DiffEditorContentRight .DiffEditorRows .EditorRow:not(.DiffEditorLineMissing)'
    await page.locator(selector).nth(index).click(options)
    // let focus settle: keys pressed right after a click can reach the text instead of the
    // focused widget in Lvce Editor (see the find finding); the same delay is used for VS Code
    await page.waitForTimeout(500)
  },

  async closeEditor(page) {
    await page.keyboard.press('Control+w')
    await page.waitForTimeout(500)
  },

  // Rows currently rendered, keyed by line numbers. In side by side mode the
  // gutter of each pane lists line numbers (with a Deletion / Insertion class
  // for changed lines) and the rows list the text; filler rows have no number.
  async collectVisible(page) {
    return page.evaluate(() => {
      const changedRanges = (row) => {
        const ranges = []
        let offset = 0
        for (const span of row.querySelectorAll(':scope > span')) {
          const length = span.textContent.length
          if (span.className.includes('DiffToken--changed')) {
            const last = ranges.at(-1)
            if (last && last[1] === offset) {
              last[1] = offset + length
            } else {
              ranges.push([offset, offset + length])
            }
          }
          offset += length
        }
        return ranges
      }
      const rowText = (row) => Array.from(row.querySelectorAll(':scope > span'), (span) => span.textContent).join('')
      const root = document.querySelector('.DiffEditor')
      if (!root) {
        return { rows: [] }
      }
      const result = { inline: [], left: [], right: [] }
      if (root.classList.contains('InlineDiffEditor')) {
        const gutter = [...root.querySelectorAll('.DiffEditorGutter > .DiffEditorLineNumberRow')]
        const rows = [...root.querySelectorAll('.DiffEditorRows > .EditorRow')]
        rows.forEach((row, i) => {
          const cols = gutter[i] ? Array.from(gutter[i].querySelectorAll('.DiffEditorLineNumberColumn'), (c) => c.textContent.trim()) : []
          const type = row.classList.contains('Deletion') ? 'delete' : row.classList.contains('Insertion') ? 'insert' : 'equal'
          result.inline.push({ changed: changedRanges(row), newLine: Number(cols[1]) || 0, oldLine: Number(cols[0]) || 0, text: rowText(row), type })
        })
        return result
      }
      for (const [side, selector] of [
        ['left', '.DiffEditorContentLeft'],
        ['right', '.DiffEditorContentRight'],
      ]) {
        const pane = root.querySelector(selector)
        if (!pane) {
          continue
        }
        const numbers = [...pane.querySelectorAll('.DiffEditorGutter > .DiffEditorLineNumber')]
        const rows = [...pane.querySelectorAll('.DiffEditorRows > .EditorRow:not(.DiffEditorLineMissing)')]
        numbers.forEach((number, i) => {
          const type = number.classList.contains('DiffEditorLineNumberDeletion')
            ? 'delete'
            : number.classList.contains('DiffEditorLineNumberInsertion')
              ? 'insert'
              : 'equal'
          // the +/- indicator is a child element; keep only the digits
          const line = Number(number.textContent.replace(/\D/g, '')) || 0
          result[side].push({ changed: rows[i] ? changedRanges(rows[i]) : [], line, text: rows[i] ? rowText(rows[i]) : '', type })
        })
      }
      return result
    })
  },

  // text of notices (too large, only line endings differ, ...) and similar
  async notices(page) {
    return page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '.DiffEditor [class*="Notice"], .DiffEditor [class*="Message"], .DiffEditor [role="status"], .DiffEditor [role="alert"]',
        ),
        (n) => n.textContent.trim(),
      ).filter(Boolean),
    )
  },

  // the first line number shown at the top of the modified side
  async firstVisibleLine(page) {
    return page.evaluate(() => {
      const root = document.querySelector('.DiffEditor')
      if (!root) {
        return undefined
      }
      const top = root.getBoundingClientRect().top
      const candidates = root.classList.contains('InlineDiffEditor')
        ? Array.from(root.querySelectorAll('.DiffEditorGutter > .DiffEditorLineNumberRow'), (el) => ({
            el,
            text:
              el.querySelectorAll('.DiffEditorLineNumberColumn')[1]?.textContent ||
              el.querySelectorAll('.DiffEditorLineNumberColumn')[0]?.textContent,
          }))
        : Array.from(root.querySelectorAll('.DiffEditorContentRight .DiffEditorGutter > .DiffEditorLineNumber'), (el) => ({
            el,
            text: el.textContent.replace(/\D/g, ''),
          }))
      const visible = candidates
        .filter(({ el, text }) => text && text.trim() && el.getBoundingClientRect().bottom > top + 1)
        .sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top)
      return visible.length > 0 ? Number(visible[0].text.trim()) : undefined
    })
  },
}

// --- VS Code -------------------------------------------------------------------

export const vscode = {
  name: 'vscode',
  editorArea: '.part.editor',
  diffRoot: '.monaco-diff-editor',
  relaunchPerCase: false,

  async openSourceControl(page) {
    await page.keyboard.press('Control+Shift+G')
    await page.locator('.scm-view .monaco-list-row').first().waitFor({ timeout: 30_000 })
    await page.waitForTimeout(2000)
    // collapse the Graph section so that every changed file is visible
    const graph = page.locator('.pane-header', { hasText: 'Graph' })
    if ((await graph.count()) > 0 && (await graph.first().getAttribute('aria-expanded')) === 'true') {
      await graph.first().locator('.title').first().click()
      await page.waitForTimeout(500)
    }
  },

  async activeTabTitle(page) {
    return page.evaluate(() => {
      const tab = document.querySelector('.part.editor .tab.active .label-name') || document.querySelector('.part.editor .tab.active')
      return tab ? tab.textContent.trim() : ''
    })
  },

  // index (in visual order) of the Source Control row for `file` in `group`
  async findRow(page, file, group) {
    return page.evaluate(
      ({ dir, group, name }) => {
        const rows = [...document.querySelectorAll('.scm-view .monaco-list-row')].toSorted(
          (a, b) => Number.parseFloat(a.style.top) - Number.parseFloat(b.style.top),
        )
        let currentGroup = ''
        for (const row of rows) {
          if (row.querySelector('.resource-group')) {
            currentGroup = row.querySelector('.resource-group .name')?.textContent.trim() || row.textContent.trim()
            continue
          }
          const label = row.querySelector('.label-name')?.textContent.trim()
          const description = row.querySelector('.label-description')?.textContent.trim() || ''
          if (label === name && description.includes(dir) && (!group || currentGroup === group)) {
            return row.getAttribute('data-index')
          }
        }
        return null
      },
      { dir: dirname(file), group, name: basename(file) },
    )
  },

  async openDiff(page, file, { group } = {}) {
    const index = await this.findRow(page, file, group)
    if (index === null) {
      throw new Error(`no Source Control row for ${file}`)
    }
    const start = Date.now()
    await page.locator(`.scm-view .monaco-list-row[data-index="${index}"]`).click()
    const deadline = Date.now() + 30_000
    while (Date.now() < deadline) {
      const state = await page.evaluate(() => {
        const group = document.querySelector('.part.editor .editor-group-container.active') || document.querySelector('.part.editor')
        if (group.querySelector('.monaco-diff-editor .editor.modified .view-line, .monaco-diff-editor .editor.original .view-line')) {
          return 'diff'
        }
        if (group.querySelector('.monaco-editor .view-line')) {
          return 'editor'
        }
        const content = group.querySelector('.editor-container')
        if (content && content.textContent.trim()) {
          return 'other'
        }
        return ''
      })
      // "other" (for example a binary file placeholder) only counts once no diff or
      // text editor has appeared for a while: a diff can show text before its lines
      if (state === 'diff' || state === 'editor' || (state === 'other' && Date.now() - start > 2500)) {
        return { kind: state, ms: Date.now() - start, tab: await this.activeTabTitle(page) }
      }
      await sleep(30)
    }
    return { kind: 'empty', ms: Date.now() - start, tab: await this.activeTabTitle(page) }
  },

  async getMode(page) {
    return page.evaluate(() => {
      const diff = document.querySelector('.part.editor .monaco-diff-editor')
      if (!diff) {
        return undefined
      }
      return diff.classList.contains('side-by-side') ? 'side' : 'inline'
    })
  },

  // the layout is the diffEditor.renderSideBySide setting, which VS Code applies live
  async setMode(page, mode, session, extraSettings = {}) {
    writeSettings('vscode', session.root, { ...session.settings, 'diffEditor.renderSideBySide': mode === 'side', ...extraSettings })
    if ((await this.getMode(page)) === undefined) {
      return undefined
    }
    const deadline = Date.now() + 5000
    while (Date.now() < deadline) {
      if ((await this.getMode(page)) === mode) {
        break
      }
      await sleep(100)
    }
    await page.waitForTimeout(800)
    return this.getMode(page)
  },

  async scroll(page, deltaY, deltaX = 0) {
    const box = await page.locator('.part.editor .monaco-diff-editor').first().boundingBox()
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2)
    await page.mouse.wheel(deltaX, deltaY)
    await page.waitForTimeout(400)
  },

  async clickModifiedRow(page, index, options = {}) {
    const top = await page.evaluate((index) => {
      const lines = [...document.querySelectorAll('.part.editor .monaco-diff-editor .editor.modified .view-line')].toSorted(
        (a, b) => Number.parseFloat(a.style.top) - Number.parseFloat(b.style.top),
      )
      const line = lines[index]
      if (!line) {
        return null
      }
      const box = line.getBoundingClientRect()
      return { x: box.left + 20, y: box.top + box.height / 2 }
    }, index)
    if (top) {
      await page.mouse.click(top.x, top.y, options)
      await page.waitForTimeout(500)
    }
  },

  async closeEditor(page) {
    await page.keyboard.press('Control+w')
    await page.waitForTimeout(500)
  },

  // Rows currently rendered. Monaco positions lines, overlays and line numbers
  // absolutely, so they are joined by their `top`.
  async collectVisible(page) {
    return page.evaluate(() => {
      const diff = document.querySelector('.part.editor .monaco-diff-editor')
      if (!diff) {
        return {}
      }
      const collect = (editor, kind) => {
        if (!editor) {
          return []
        }
        const byTop = new Map()
        const entry = (top) => {
          if (!byTop.has(top)) {
            byTop.set(top, { changed: [], line: 0, text: '', type: 'equal' })
          }
          return byTop.get(top)
        }
        for (const el of editor.querySelectorAll('.margin-view-overlays > div')) {
          const number = el.querySelector('.line-numbers')
          if (number) {
            entry(el.style.top).line = Number(number.textContent.trim()) || 0
          }
        }
        for (const el of editor.querySelectorAll('.view-overlays > div')) {
          if (el.querySelector(`.line-${kind}`)) {
            entry(el.style.top).type = kind
          }
        }
        for (const el of editor.querySelectorAll('.view-lines > .view-line')) {
          entry(el.style.top).text = el.textContent.replace(/\u00a0/g, ' ')
        }
        return [...byTop.entries()]
          .sort((a, b) => Number.parseFloat(a[0]) - Number.parseFloat(b[0]))
          .map(([, value]) => value)
          .filter((row) => row.line)
      }
      if (diff.classList.contains('side-by-side')) {
        return { left: collect(diff.querySelector('.editor.original'), 'delete'), right: collect(diff.querySelector('.editor.modified'), 'insert') }
      }
      return { right: collect(diff.querySelector('.editor.modified'), 'insert') }
    })
  },

  async notices(page) {
    return page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '.part.editor .monaco-diff-editor .diff-hidden-lines, .part.editor .editor-container .monaco-editor-pane-placeholder, .part.editor .editor-container .binary-container, .part.editor .editor-container .monaco-workbench-editor-placeholder, .part.editor .editor-container [role="alert"]',
        ),
        (n) => n.textContent.trim(),
      ).filter(Boolean),
    )
  },

  async firstVisibleLine(page) {
    return page.evaluate(() => {
      const editor = document.querySelector('.part.editor .monaco-diff-editor .editor.modified')
      if (!editor) {
        return undefined
      }
      const numbers = Array.from(editor.querySelectorAll('.margin-view-overlays .line-numbers'), (el) => ({
        line: Number(el.textContent.trim()),
        top: el.getBoundingClientRect().top,
      }))
        .filter((x) => x.line)
        .sort((a, b) => a.top - b.top)
      const editorTop = editor.getBoundingClientRect().top
      const first = numbers.find((x) => x.top >= editorTop - 2)
      return first ? first.line : undefined
    })
  },
}

export const drivers = { lvce, vscode }
