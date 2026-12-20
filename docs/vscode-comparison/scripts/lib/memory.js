// Memory of a whole Electron process tree: PSS (proportional set size, so that
// shared pages are not counted twice) and RSS from /proc/<pid>/smaps_rollup.
import { readdirSync, readFileSync } from 'node:fs'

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

const readProcess = (pid) => {
  try {
    const text = readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8')
    const get = (key) => Number(new RegExp(`^${key}:\\s+(\\d+) kB`, 'm').exec(text)?.[1] || 0)
    const cmdline = readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0')
    const type =
      cmdline.find((arg) => arg.startsWith('--type='))?.slice('--type='.length) ||
      (cmdline.some((arg) => arg.includes('extensionHost') || arg.includes('node.mojom')) ? 'utility' : 'main')
    const name =
      cmdline.find((arg) => arg.startsWith('--utility-sub-type='))?.slice('--utility-sub-type='.length) ||
      cmdline
        .find((arg) => arg.endsWith('.js'))
        ?.split('/')
        .slice(-2)
        .join('/') ||
      ''
    return { name, pid, pss: get('Pss'), rss: get('Rss'), type }
  } catch {
    return undefined
  }
}

export const measureMemory = (rootPid) => {
  const processes = getDescendants(rootPid).map(readProcess).filter(Boolean)
  const sum = (key) => processes.reduce((total, p) => total + p[key], 0)
  return { processCount: processes.length, processes, pssKiB: sum('pss'), rssKiB: sum('rss') }
}
