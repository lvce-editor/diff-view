// Launches Lvce Editor or VS Code with a fresh, isolated profile through
// Playwright's Electron support.
//
// Every launch gets its own temporary XDG_* directories and --user-data-dir, so
// the real settings of either editor are never read or changed.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// resolve playwright from the working directory (the scratch directory where it is installed)
const require = createRequire(join(process.cwd(), 'noop.js'))
const { _electron } = require('playwright')

export const width = 1600
export const height = 1000

// VS Code keeps every setting at its default except noise unrelated to the
// diff editor (welcome page, trust, telemetry, AI features, recommendations,
// TS/JS validation squiggles).
export const vscodeBaseSettings = {
  'chat.disableAIFeatures': true,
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
}

export const settingsPath = (editor, root) =>
  editor === 'vscode'
    ? [join(root, 'user-data', 'User', 'settings.json')]
    : // the application name is lvce in releases and lvce-oss in development builds
      [join(root, 'config', 'lvce', 'settings.json'), join(root, 'config', 'lvce-oss', 'settings.json')]

export const writeSettings = (editor, root, settings) => {
  const all = editor === 'vscode' ? { ...vscodeBaseSettings, ...settings } : settings
  for (const path of settingsPath(editor, root)) {
    mkdirSync(join(path, '..'), { recursive: true })
    writeFileSync(path, JSON.stringify(all, null, 2) + '\n')
  }
}

/**
 * @param {{ editor: 'lvce' | 'vscode', exe: string, repo: string, settings?: object, size?: { width: number, height: number } }} options
 */
export const launch = async ({ editor, exe, repo, settings = {}, size = { height, width } }) => {
  const root = mkdtempSync(join(tmpdir(), `diff-compare-${editor}-`))
  writeSettings(editor, root, settings)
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
  args.push(repo)
  const app = await _electron.launch({ args, env, executablePath: exe, timeout: 120_000 })
  const page = await app.firstWindow()
  await setWindowSize(app, size)
  await page.waitForTimeout(5000)
  return { app, editor, page, root, settings }
}

export const setWindowSize = async (app, size) => {
  await app.evaluate(({ BrowserWindow }, size) => {
    const window = BrowserWindow.getAllWindows()[0]
    window.unmaximize()
    window.setBounds({ height: size.height, width: size.width, x: 0, y: 0 })
  }, size)
}

export const close = async ({ app, root }) => {
  try {
    await Promise.race([app.close(), new Promise((resolve) => setTimeout(resolve, 15_000))])
  } finally {
    try {
      app.process().kill('SIGKILL')
    } catch {
      // already exited
    }
    rmSync(root, { force: true, recursive: true })
  }
}
