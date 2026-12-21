// Reads computed styles of the corresponding parts of both diff views
// (backgrounds of changed lines and characters, fonts, row height, gutter,
// filler rows, sash, scroll bar) and takes close-up screenshots of the first
// change, in each editor's default theme.
//
//   xvfb-run-safe -a -s '-screen 0 1600x1000x24' --wm \
//     node styles.js --editor lvce --exe <lvce> --repos <fixtures> --out <dir> [--settings JSON]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { drivers } from './lib/drivers.js'
import { close, launch } from './lib/launch.js'

const { values: options } = parseArgs({
  options: {
    editor: { type: 'string' },
    exe: { type: 'string' },
    fixture: { type: 'string', default: 'small/greeter.ts' },
    name: { type: 'string', default: 'default-theme' },
    out: { type: 'string' },
    repos: { type: 'string' },
    settings: { type: 'string', default: '{}' },
  },
})

const d = drivers[options.editor]
const colors = ['backgroundColor', 'color', 'backgroundImage', 'borderLeft', 'borderRight', 'outline']
const font = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'fontFeatureSettings']

// [part, selector, properties]
const parts = {
  lvce: [
    ['diff background', '.DiffEditor', ['backgroundColor']],
    ['text row', '.DiffEditorContentRight .DiffEditorRows .EditorRow', font],
    ['inserted line', '.DiffEditorContentRight .EditorRow.Insertion', colors],
    ['deleted line', '.DiffEditorContentLeft .EditorRow.Deletion', colors],
    ['inserted characters', '.DiffEditorContentRight .DiffToken--inserted', colors],
    ['deleted characters', '.DiffEditorContentLeft .DiffToken--removed', colors],
    ['filler (missing lines)', '.DiffEditorLineMissing', colors],
    ['gutter (modified)', '.DiffEditorContentRight .DiffEditorGutter', ['backgroundColor', 'paddingLeft', 'paddingRight']],
    [
      'line number',
      '.DiffEditorContentRight .DiffEditorGutter > .DiffEditorLineNumber:not(.DiffEditorLineNumberInsertion)',
      ['color', 'fontSize', 'textAlign'],
    ],
    ['line number (inserted line)', '.DiffEditorContentRight .DiffEditorLineNumberInsertion', colors],
    ['+/- indicator', '.DiffEditorContentRight .DiffEditorLineNumberIndicator', ['color', 'fontSize']],
    ['sash between panes', '.DiffEditor .SashVertical', ['backgroundColor', 'borderLeft']],
    ['vertical scroll bar', '.DiffEditor [class*="ScrollBar"]:not([class*="Horizontal"])', ['backgroundColor']],
    [
      'scroll bar change marker',
      '.DiffEditor [class*="ScrollBar"] [class*="Insert"], .DiffEditor [class*="ScrollBar"] [class*="Marker"]',
      ['backgroundColor'],
    ],
  ],
  vscode: [
    ['diff background', '.part.editor .monaco-diff-editor .editor.modified .monaco-editor-background', ['backgroundColor']],
    ['text row', '.part.editor .monaco-diff-editor .editor.modified .view-line', font],
    ['inserted line', '.part.editor .monaco-diff-editor .editor.modified .view-overlays .line-insert', colors],
    ['deleted line', '.part.editor .monaco-diff-editor .editor.original .view-overlays .line-delete', colors],
    ['inserted characters', '.part.editor .monaco-diff-editor .editor.modified .char-insert', colors],
    ['deleted characters', '.part.editor .monaco-diff-editor .editor.original .char-delete', colors],
    ['filler (missing lines)', '.part.editor .monaco-diff-editor .diagonal-fill', colors],
    ['gutter (modified)', '.part.editor .monaco-diff-editor .editor.modified .margin', ['backgroundColor']],
    ['line number', '.part.editor .monaco-diff-editor .editor.modified .line-numbers', ['color', 'fontSize', 'textAlign']],
    [
      'line number (inserted line)',
      '.part.editor .monaco-diff-editor .editor.modified .margin-view-overlays .line-insert, .part.editor .monaco-diff-editor .editor.modified .margin-view-overlays .gutter-insert',
      colors,
    ],
    [
      '+/- indicator',
      '.part.editor .monaco-diff-editor .editor.modified .codicon-diff-insert, .part.editor .monaco-diff-editor .editor.modified .insert-sign',
      ['color', 'fontSize'],
    ],
    ['sash between panes', '.part.editor .monaco-diff-editor .monaco-sash.vertical', ['backgroundColor', 'borderLeft']],
    ['vertical scroll bar', '.part.editor .monaco-diff-editor .editor.modified .scrollbar.vertical', ['backgroundColor']],
    [
      'scroll bar change marker',
      '.part.editor .monaco-diff-editor .diffOverview canvas, .part.editor .monaco-diff-editor .diffViewport',
      ['backgroundColor'],
    ],
  ],
}

const main = async () => {
  mkdirSync(options.out, { recursive: true })
  const session = await launch({
    editor: options.editor,
    exe: options.exe,
    repo: join(options.repos, 'files'),
    settings: JSON.parse(options.settings),
  })
  const { page } = session
  try {
    await d.openSourceControl(page)
    await d.openDiff(page, options.fixture, { group: 'Changes' })
    await d.setMode(page, 'side', session)
    await page.waitForTimeout(1500)
    for (let i = 0; i < 3; i++) {
      await d.scroll(page, -100_000)
    }
    await page.waitForTimeout(800)
    const result = await page.evaluate((parts) => {
      const out = {}
      for (const [part, selector, props] of parts) {
        const el = document.querySelector(selector)
        if (!el) {
          out[part] = null
          continue
        }
        const style = getComputedStyle(el)
        const box = el.getBoundingClientRect()
        out[part] = { height: Math.round(box.height * 10) / 10, width: Math.round(box.width * 10) / 10 }
        for (const prop of props) {
          out[part][prop] = style[prop]
        }
        if (part === '+/- indicator') {
          out[part].text = el.textContent || getComputedStyle(el, '::before').content
        }
      }
      return out
    }, parts[options.editor])
    writeFileSync(join(options.out, `styles-${options.name}.json`), JSON.stringify(result, null, 2) + '\n')
    // close-up of the first change: 640x220 px from the top left of the diff
    const box = await page.locator(d.diffRoot).first().boundingBox()
    await page.screenshot({ clip: { height: 260, width: 760, x: box.x, y: box.y }, path: join(options.out, `closeup-${options.name}.png`) })
    await page
      .locator(d.editorArea)
      .first()
      .screenshot({ path: join(options.out, `editor-${options.name}.png`) })
    console.log(JSON.stringify(result, null, 1))
  } finally {
    await close(session)
  }
}

await main()
