// Generates the diff fixtures used by the LVCE vs VS Code diff view comparison.
//
// Usage: node generate-fixtures.js <targetDir>
//
// Creates a git repository at <targetDir>, commits every "before" file and then
// writes the "after" files as unstaged working tree changes. Both editors then
// open the same diffs through their Source Control view.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const join2 = (lines) => lines.join('\n') + '\n'
const leadingTabRe = /^\t/
const trailingCommaRe = /,$/

// ---------------------------------------------------------------------------
// Generated (medium / large) fixtures

const pickEdit = (i) => {
  if (i === 7) {
    return 'replace-block'
  }
  if (i % 37 === 5) {
    return 'modify'
  }
  if (i % 53 === 11) {
    return 'insert'
  }
  if (i % 61 === 17) {
    return 'delete'
  }
  if (i % 97 === 23) {
    return 'rename'
  }
  if (i % 89 === 41) {
    return 'whitespace'
  }
  return ''
}

const languages = {
  ts: {
    header: ['// Generated scoring helpers', "import { clamp } from './clamp.ts'", ''],
    unit: (i) => [
      '/**',
      ` * Computes the weighted score for bucket ${i}.`,
      ' */',
      `export const computeScore${i} = (input: number, weight: number): number => {`,
      `  const scaled = input * weight + ${i}`,
      `  if (scaled > ${i * 3}) {`,
      `    return clamp(scaled - ${i % 7})`,
      '  }',
      '  return scaled',
      '}',
      '',
    ],
    edits: {
      modify: (l) => l.map((x) => x.replace('input * weight +', 'input * weight * 2 +')),
      insert: (l, i) => [...l.slice(0, 5), `  const offset = ${i} % 4`, "  console.log('scaled', scaled, offset)", '  void offset', ...l.slice(5)],
      delete: (l) => [...l.slice(0, 5), ...l.slice(8)],
      rename: (l, i) => l.map((x) => x.replace(`computeScore${i}`, `computeWeightedScore${i}`)),
      whitespace: (l) => l.map((x, j) => (j >= 4 && j <= 8 ? '  ' + x : x)),
      'replace-block': (_l, i) => [
        `export class ScoreCache${i} {`,
        '  private readonly entries = new Map<string, number>()',
        '  get(key: string): number | undefined {',
        '    return this.entries.get(key)',
        '  }',
        '}',
        '',
      ],
    },
  },
  py: {
    header: ['"""Generated scoring helpers."""', 'from math import floor', '', ''],
    unit: (i) => [
      `def compute_score_${i}(value, weight):`,
      `    """Compute the weighted score for bucket ${i}."""`,
      `    scaled = value * weight + ${i}`,
      `    if scaled > ${i * 3}:`,
      `        return floor(scaled - ${i % 7})`,
      '    return scaled',
      '',
      '',
    ],
    edits: {
      modify: (l) => l.map((x) => x.replace('value * weight +', 'value * weight * 2 +')),
      insert: (l, i) => [...l.slice(0, 3), `    offset = ${i} % 4`, '    print("scaled", scaled, offset)', ...l.slice(3)],
      delete: (l) => [...l.slice(0, 3), ...l.slice(5)],
      rename: (l, i) => l.map((x) => x.replace(`compute_score_${i}`, `compute_weighted_score_${i}`)),
      whitespace: (l) => l.map((x, j) => (j >= 2 && j <= 5 ? x + '   ' : x)),
      'replace-block': (_l, i) => [`class ScoreCache${i}:`, '    def __init__(self):', '        self.entries = {}', '', ''],
    },
  },
  go: {
    header: ['package handlers', '', 'import "fmt"', '', 'var _ = fmt.Sprintf', ''],
    unit: (i) => [
      `// ComputeScore${i} computes the weighted score for bucket ${i}.`,
      `func ComputeScore${i}(input int, weight int) int {`,
      `\tscaled := input*weight + ${i}`,
      `\tif scaled > ${i * 3} {`,
      `\t\treturn scaled - ${i % 7}`,
      '\t}',
      '\treturn scaled',
      '}',
      '',
    ],
    edits: {
      modify: (l) => l.map((x) => x.replace('input*weight +', 'input*weight*2 +')),
      insert: (l, i) => [...l.slice(0, 3), `\toffset := ${i} % 4`, '\tfmt.Println("scaled", scaled, offset)', ...l.slice(3)],
      delete: (l) => [...l.slice(0, 3), ...l.slice(6)],
      rename: (l, i) => l.map((x) => x.replaceAll(`ComputeScore${i}`, `ComputeWeightedScore${i}`)),
      whitespace: (l) => l.map((x, j) => (j >= 2 && j <= 6 ? x.replace(leadingTabRe, '    ') : x)),
      'replace-block': (_l, i) => [`type ScoreCache${i} struct {`, '\tentries map[string]int', '}', ''],
    },
  },
  json: {
    header: ['['],
    unit: (i) => [
      '  {',
      `    "id": ${i},`,
      `    "name": "item-${i}",`,
      '    "tags": ["alpha", "beta"],',
      `    "price": ${(i * 1.5).toFixed(2)},`,
      '    "active": true',
      '  },',
    ],
    edits: {
      modify: (l, i) => l.map((x) => x.replace(`"price": ${(i * 1.5).toFixed(2)}`, `"price": ${(i * 1.75).toFixed(2)}`)),
      insert: (l) => [...l.slice(0, 5), '    "discount": 0.1,', '    "currency": "EUR",', ...l.slice(5)],
      delete: () => [],
      rename: (l) => l.map((x) => x.replace('"beta"', '"gamma"')),
      whitespace: (l) => l.map((x, j) => (j >= 1 && j <= 5 ? '  ' + x : x)),
      'replace-block': (_l, i) => ['  {', `    "id": ${i},`, '    "removed": true', '  },'],
    },
    footer: (lines) => {
      // strip the trailing comma of the last record
      const last = lines.length - 1
      return [...lines.slice(0, last), lines[last].replace(trailingCommaRe, ''), ']']
    },
  },
}

const generate = (lang, targetLines) => {
  const def = languages[lang]
  const before = [...def.header]
  const after = [...def.header]
  for (let i = 0; before.length < targetLines; i++) {
    const unit = def.unit(i)
    before.push(...unit)
    const edit = pickEdit(i)
    after.push(...(edit ? def.edits[edit](unit, i) : unit))
  }
  if (def.footer) {
    return { before: join2(def.footer(before)), after: join2(def.footer(after)) }
  }
  return { before: join2(before), after: join2(after) }
}

// ---------------------------------------------------------------------------
// Small hand written fixtures

const small = {
  'small/greeter.ts': {
    before: `import { formatName } from './format.ts'

export interface Greeting {
  readonly name: string
  readonly language: string
}

export const greet = (greeting: Greeting): string => {
  const name = formatName(greeting.name)
  if (greeting.language === 'de') {
    return \`Hallo \${name}\`
  }
  return \`Hello \${name}\`
}

export const greetAll = (greetings: readonly Greeting[]): string[] => {
  return greetings.map(greet)
}
`,
    after: `import { formatName } from './format.ts'

export interface Greeting {
  readonly name: string
  readonly language: string
  readonly excited?: boolean
}

export const greet = (greeting: Greeting): string => {
  const name = formatName(greeting.name.trim())
  const suffix = greeting.excited ? '!' : '.'
  if (greeting.language === 'de') {
    return \`Hallo \${name}\${suffix}\`
  }
  return \`Hello \${name}\${suffix}\`
}
`,
  },
  'small/inventory.py': {
    before: `from dataclasses import dataclass


@dataclass
class Item:
    name: str
    quantity: int
    price: float


def total_value(items):
    total = 0
    for item in items:
        total += item.quantity * item.price
    return total


def restock(items, amount):
    for item in items:
        item.quantity += amount
`,
    after: `from dataclasses import dataclass


@dataclass
class Item:
    name: str
    quantity: int
    price: float
    discount: float = 0.0


def total_value(items):
    return sum(item.quantity * item.price * (1 - item.discount) for item in items)


def restock(items, amount):
    for item in items:
        item.quantity += amount
`,
  },
  'small/config.json': {
    before: `{
  "name": "example-app",
  "version": "1.2.3",
  "private": true,
  "scripts": {
    "build": "tsc -b",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^4.18.2",
    "zod": "^3.22.0"
  }
}
`,
    after: `{
  "name": "example-app",
  "version": "1.3.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -b",
    "lint": "eslint .",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.0.0"
  }
}
`,
  },
  'small/button.css': {
    before: `.button {
  display: inline-block;
  padding: 4px 8px;
  color: #ffffff;
  background: #0e639c;
  border: none;
}

.button:hover {
  background: #1177bb;
}
`,
    after: `.button {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  color: #ffffff;
  background: var(--button-background, #0e639c);
  border: none;
  border-radius: 2px;
}

.button:hover {
  background: var(--button-hover-background, #1177bb);
}

.button:disabled {
  opacity: 0.5;
}
`,
  },
  'small/README.md': {
    before: `# Example Project

A small example project used to compare diff editors.

## Installation

Run \`npm install\` to install the dependencies.

## Usage

Start the server with \`npm start\` and open http://localhost:3000.

## License

MIT
`,
    after: `# Example Project

A small example project used to compare the diff editors of two code editors.

## Installation

Run \`npm ci\` to install the dependencies.

## Usage

Start the server with \`npm start\` and open http://localhost:3000.
Set \`PORT\` to use a different port.

## License

MIT
`,
  },
  'small/server.go': {
    before: `package main

import (
	"fmt"
	"net/http"
)

func handler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "Hello, %s!", r.URL.Path[1:])
}

func main() {
	http.HandleFunc("/", handler)
	http.ListenAndServe(":8080", nil)
}
`,
    after: `package main

import (
	"fmt"
	"log"
	"net/http"
)

func handler(w http.ResponseWriter, r *http.Request) {
	name := r.URL.Path[1:]
	if name == "" {
		name = "world"
	}
	fmt.Fprintf(w, "Hello, %s!", name)
}

func main() {
	http.HandleFunc("/", handler)
	log.Fatal(http.ListenAndServe(":8080", nil))
}
`,
  },
  'small/parser.rs': {
    before: `use std::collections::HashMap;

pub fn parse(input: &str) -> HashMap<String, String> {
    let mut result = HashMap::new();
    for line in input.lines() {
        let parts: Vec<&str> = line.split('=').collect();
        if parts.len() == 2 {
            result.insert(parts[0].to_string(), parts[1].to_string());
        }
    }
    result
}
`,
    after: `use std::collections::HashMap;

pub fn parse(input: &str) -> HashMap<String, String> {
    let mut result = HashMap::new();
    for line in input.lines().filter(|line| !line.starts_with('#')) {
        if let Some((key, value)) = line.split_once('=') {
            result.insert(key.trim().to_string(), value.trim().to_string());
        }
    }
    result
}
`,
  },
}

// ---------------------------------------------------------------------------
// Edge cases

const movedFunction = [
  'export const formatDate = (date: Date): string => {',
  "  const year = date.getFullYear().toString().padStart(4, '0')",
  "  const month = (date.getMonth() + 1).toString().padStart(2, '0')",
  "  const day = date.getDate().toString().padStart(2, '0')",
  '  return `${year}-${month}-${day}`',
  '}',
  '',
]
const otherFunctions = []
for (let i = 0; i < 6; i++) {
  otherFunctions.push(`export const helper${i} = (value: number): number => {`, `  return value * ${i + 2}`, '}', '')
}

const longLine = (word) => `export const longLine = [${Array.from({ length: 40 }, (_, i) => `'${i === 21 ? word : 'value' + i}'`).join(', ')}]`

const edge = {
  'edge/whitespace-only.ts': {
    before: join2([
      'export const sum = (values: number[]): number => {',
      '  let total = 0',
      '  for (const value of values) {',
      '    total += value',
      '  }',
      '  return total',
      '}',
    ]),
    after: join2([
      'export const sum = (values: number[]): number => {',
      '    let total = 0  ',
      '    for (const value of values) {',
      '        total += value',
      '    }',
      '    return total',
      '}',
    ]),
  },
  'edge/long-lines.ts': {
    before: join2(['// a single very long line with one changed word in the middle', longLine('changeMe'), 'export const after = 1']),
    after: join2(['// a single very long line with one changed word in the middle', longLine('changedValue'), 'export const after = 1']),
  },
  'edge/trailing-newline.txt': {
    before: 'first line\nsecond line\nlast line\n',
    after: 'first line\nsecond line\nlast line',
  },
  'edge/crlf.txt': {
    before: 'one\ntwo\nthree\n',
    after: 'one\r\ntwo\r\nthree\r\n',
  },
  'edge/unicode.txt': {
    before: 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n',
    after: 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n',
  },
  'edge/moved-block.ts': {
    before: join2([...movedFunction, ...otherFunctions]),
    after: join2([...otherFunctions, ...movedFunction]),
  },
  'edge/deleted-file.ts': {
    before: join2(['export const removed = true', 'export const reason = "this file is deleted in the working tree"']),
    after: undefined,
  },
}

// ---------------------------------------------------------------------------

export const getFixtures = () => {
  const fixtures = { ...small }
  const medium = generate('ts', 500)
  fixtures['medium/service.ts'] = medium
  fixtures['medium/models.py'] = generate('py', 500)
  fixtures['medium/handlers.go'] = generate('go', 500)
  fixtures['medium/data.json'] = generate('json', 500)
  fixtures['large/renderer.ts'] = generate('ts', 10_000)
  fixtures['large/pipeline.py'] = generate('py', 10_000)
  fixtures['large/records.json'] = generate('json', 20_000)
  // larger than the 500,000 character stdout limit of the LVCE git extension
  fixtures['large/huge.ts'] = generate('ts', 30_000)
  Object.assign(fixtures, edge)
  return fixtures
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'pipe' })

const main = () => {
  const target = process.argv[2]
  if (!target) {
    console.error('usage: node generate-fixtures.js <targetDir>')
    process.exit(1)
  }
  rmSync(target, { force: true, recursive: true })
  mkdirSync(target, { recursive: true })
  git(target, 'init', '-q', '-b', 'main')
  git(target, 'config', 'core.autocrlf', 'false')
  const fixtures = getFixtures()
  for (const [path, { before }] of Object.entries(fixtures)) {
    mkdirSync(dirname(join(target, path)), { recursive: true })
    writeFileSync(join(target, path), before)
  }
  git(target, 'add', '-A')
  git(target, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.com', 'commit', '-q', '-m', 'before')
  for (const [path, { after }] of Object.entries(fixtures)) {
    if (after === undefined) {
      rmSync(join(target, path))
    } else {
      writeFileSync(join(target, path), after)
    }
  }
  for (const [path, { before, after }] of Object.entries(fixtures)) {
    const lines = (s) => (s === undefined ? 0 : s.split('\n').length)
    console.log(`${path}\t${lines(before)} -> ${lines(after)} lines`)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
