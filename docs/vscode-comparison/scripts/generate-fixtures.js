// Generates the diff fixtures used by the Lvce Editor vs VS Code diff view comparison.
//
// Usage: node generate-fixtures.js <targetDir>
//
// Creates two git repositories, <targetDir>/files (content fixtures: small,
// medium, large and per-language files) and <targetDir>/edge (edge cases), so
// that every changed file fits in the Source Control view without scrolling.
// Each repository commits the "before" files and then writes the "after" files
// as working tree changes. A few edge cases also get a staged state (a staged
// rename, and a file with both staged and unstaged changes). Both editors open
// the same diffs through their Source Control view.
//
// The fixture contents are also exported (getFixtures) so that reference-diff.js
// can compute VS Code's diff for each one.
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
// More languages (syntax highlighting inside diffs)

const lang = {
  'lang/index.html': {
    before: join2([
      '<!doctype html>',
      '<html lang="en">',
      '  <head>',
      '    <meta charset="utf-8" />',
      '    <title>Dashboard</title>',
      '    <link rel="stylesheet" href="style.css" />',
      '  </head>',
      '  <body>',
      '    <main id="app">',
      '      <h1>Dashboard</h1>',
      '      <p class="muted">Loading…</p>',
      '    </main>',
      '    <script src="app.js"></script>',
      '  </body>',
      '</html>',
    ]),
    after: join2([
      '<!doctype html>',
      '<html lang="en">',
      '  <head>',
      '    <meta charset="utf-8" />',
      '    <meta name="viewport" content="width=device-width, initial-scale=1" />',
      '    <title>Team dashboard</title>',
      '    <link rel="stylesheet" href="style.css" />',
      '  </head>',
      '  <body>',
      '    <main id="app" data-theme="dark">',
      '      <h1>Team dashboard</h1>',
      '      <p class="muted" aria-live="polite">Loading…</p>',
      '    </main>',
      '    <script type="module" src="app.js"></script>',
      '  </body>',
      '</html>',
    ]),
  },
  'lang/config.yaml': {
    before: join2([
      'name: build',
      'on:',
      '  push:',
      '    branches: [main]',
      'jobs:',
      '  test:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - run: npm ci',
      '      - run: npm test',
    ]),
    after: join2([
      'name: build',
      'on:',
      '  push:',
      '    branches: [main]',
      '  pull_request:',
      'jobs:',
      '  test:',
      '    runs-on: ${{ matrix.os }}',
      '    strategy:',
      '      matrix:',
      '        os: [ubuntu-latest, macos-latest]',
      '    steps:',
      '      - uses: actions/checkout@v5',
      '      - run: npm ci',
      '      - run: npm test -- --coverage',
    ]),
  },
  'lang/build.sh': {
    before: join2([
      '#!/usr/bin/env bash',
      'set -e',
      '',
      'OUT=dist',
      'rm -rf "$OUT"',
      'mkdir -p "$OUT"',
      'for f in src/*.js; do',
      '  cp "$f" "$OUT/"',
      'done',
      'echo "done"',
    ]),
    after: join2([
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      '',
      'OUT="${OUT:-dist}"',
      'rm -rf "$OUT"',
      'mkdir -p "$OUT"',
      'for f in src/*.js; do',
      '  cp "$f" "$OUT/$(basename "$f")"',
      'done',
      'echo "copied $(ls "$OUT" | wc -l) files to $OUT"',
    ]),
  },
  'lang/Main.java': {
    before: join2([
      'package app;',
      '',
      'import java.util.List;',
      '',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    List<String> names = List.of("a", "b");',
      '    for (String name : names) {',
      '      System.out.println(name);',
      '    }',
      '  }',
      '}',
    ]),
    after: join2([
      'package app;',
      '',
      'import java.util.List;',
      'import java.util.stream.Collectors;',
      '',
      'public final class Main {',
      '  public static void main(String[] args) {',
      '    List<String> names = List.of("a", "b", "c");',
      '    String joined = names.stream().map(String::toUpperCase).collect(Collectors.joining(", "));',
      '    System.out.println(joined);',
      '  }',
      '}',
    ]),
  },
  'lang/util.cpp': {
    before: join2([
      '#include <vector>',
      '#include <numeric>',
      '',
      'int sum(const std::vector<int>& values) {',
      '  int total = 0;',
      '  for (int v : values) {',
      '    total += v;',
      '  }',
      '  return total;',
      '}',
    ]),
    after: join2([
      '#include <vector>',
      '#include <numeric>',
      '',
      '// Sum of all values; returns 0 for an empty vector.',
      'long long sum(const std::vector<int>& values) {',
      '  return std::accumulate(values.begin(), values.end(), 0LL);',
      '}',
    ]),
  },
  'lang/query.sql': {
    before: join2(['SELECT id, name, email', 'FROM users', "WHERE status = 'active'", 'ORDER BY name;']),
    after: join2([
      'SELECT u.id, u.name, u.email, count(o.id) AS orders',
      'FROM users u',
      'LEFT JOIN orders o ON o.user_id = u.id',
      "WHERE u.status = 'active'",
      'GROUP BY u.id, u.name, u.email',
      'ORDER BY orders DESC, u.name;',
    ]),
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

const numbered = (count, prefix = 'line') => Array.from({ length: count }, (_, i) => `export const ${prefix}${i + 1} = ${i + 1}`)

// 300 lines with 15 scattered one-line changes (navigation, collapse unchanged regions)
const manyHunksBefore = numbered(300, 'value')
const trailingNumberRe = /= (\d+)$/
const manyHunksAfter = manyHunksBefore.map((line, i) => (i % 20 === 9 ? line.replace(trailingNumberRe, '= $1 * 10') : line))

// 2000 lines with one change near the end (initial position: reveal the first change)
const changeAtEndBefore = numbered(2000, 'entry')
const changeAtEndAfter = changeAtEndBefore.map((line, i) => (i === 1949 ? 'export const entry1950 = computeEntry(1950)' : line))

// one minified line of about 20,000 characters with a change in the middle
const minified = (variant) =>
  Array.from({ length: 400 }, (_, i) => `function f${i}(a,b){return a${i === 200 ? variant : '+'}b*${i}}`).join(';') + ';\n'

// 8x8 PNG images that differ in color
const png = (r, g, b) => {
  // minimal valid PNG built by hand (zlib stored block, no compression)
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xed_b8_83_20 ^ (c >>> 1) : c >>> 1
    }
    return c >>> 0
  })
  const crc = (buf) => {
    let c = 0xff_ff_ff_ff
    for (const byte of buf) {
      c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
    }
    return (c ^ 0xff_ff_ff_ff) >>> 0
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type), data])
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(body))
    return Buffer.concat([len, body, c])
  }
  const width = 8
  const raw = Buffer.alloc((width * 3 + 1) * width)
  for (let y = 0; y < width; y++) {
    raw[y * (width * 3 + 1)] = 0
    for (let x = 0; x < width; x++) {
      raw.set([r, g, b], y * (width * 3 + 1) + 1 + x * 3)
    }
  }
  let adler1 = 1
  let adler2 = 0
  for (const byte of raw) {
    adler1 = (adler1 + byte) % 65_521
    adler2 = (adler2 + adler1) % 65_521
  }
  const stored = Buffer.alloc(5)
  stored[0] = 1
  stored.writeUInt16LE(raw.length, 1)
  stored.writeUInt16LE(~raw.length & 0xff_ff, 3)
  const adler = Buffer.alloc(4)
  adler.writeUInt32BE(((adler2 << 16) | adler1) >>> 0)
  const idat = Buffer.concat([Buffer.from([0x78, 0x01]), stored, raw, adler])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(width, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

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
  'edge/mixed-eol.txt': {
    before: 'alpha\nbeta\ngamma\ndelta\n',
    after: 'alpha\nbeta changed\r\ngamma\r\ndelta\n',
  },
  'edge/unicode.txt': {
    before: 'Hello world\n你好，世界\nEmoji: 👍 🎉\nCafé crème\n',
    after: 'Hello world!\n你好，美丽的世界\nEmoji: 👍🏽 🎉 🚀\nCafé crème brûlée\n',
  },
  'edge/bidi-combining.txt': {
    before: 'English then עברית then English\nمرحبا بالعالم\nCombining: e\u0301 a\u0308 o\u0302\nFamily: 👨‍👩‍👧\nZero\u200bwidth space\n',
    after:
      'English then עברית חדשה then English\nمرحبا يا عالم\nCombining: e\u0301 a\u0308 o\u0302 u\u0308\nFamily: 👨‍👩‍👧‍👦\nZero\u200bwidth\u200bspaces\n',
  },
  'edge/bom.txt': {
    before: 'no byte order mark\nsecond line\n',
    after: '\ufeffno byte order mark\nsecond line\n',
  },
  'edge/moved-block.ts': {
    before: join2([...movedFunction, ...otherFunctions]),
    after: join2([...otherFunctions, ...movedFunction]),
  },
  'edge/deleted-file.ts': {
    before: join2(['export const removed = true', 'export const reason = "this file is deleted in the working tree"']),
    after: undefined,
  },
  'edge/added-file.ts': {
    before: undefined,
    after: join2(['// a new, untracked file', 'export const added = true', 'export const lines = [1, 2, 3]']),
  },
  'edge/empty-to-content.txt': {
    before: '',
    after: join2(['the file was empty', 'and now has three lines', 'of text']),
  },
  'edge/content-to-empty.txt': {
    before: join2(['this file had three lines', 'and is now empty', 'but still exists']),
    after: '',
  },
  'edge/only-insertions.ts': {
    before: join2(numbered(20)),
    after: join2([
      ...numbered(20).slice(0, 5),
      '// inserted block',
      'export const insertedA = 1',
      'export const insertedB = 2',
      ...numbered(20).slice(5, 15),
      'export const insertedC = 3',
      ...numbered(20).slice(15),
    ]),
  },
  'edge/only-deletions.ts': {
    before: join2(numbered(20)),
    after: join2([...numbered(20).slice(0, 3), ...numbered(20).slice(8, 14), ...numbered(20).slice(15)]),
  },
  'edge/first-and-last-line.ts': {
    before: join2(['// header comment, version 1', ...numbered(10), '// footer comment, version 1']),
    after: join2(['// header comment, version 2', ...numbered(10), '// footer comment, version 2']),
  },
  'edge/many-hunks.ts': {
    before: join2(manyHunksBefore),
    after: join2(manyHunksAfter),
  },
  'edge/change-at-end.ts': {
    before: join2(changeAtEndBefore),
    after: join2(changeAtEndAfter),
  },
  'edge/word-changes.ts': {
    before: join2([
      'export const createUser = (name: string, age: number) => {',
      '  const user = { name, age, createdAt: Date.now() }',
      '  validateUser(user)',
      '  return saveUser(user)',
      '}',
      '',
      'export const MAX_RETRIES = 3',
      'export const TIMEOUT_MS = 1000',
    ]),
    after: join2([
      'export const createAccount = (name: string, age: number) => {',
      '  const account = { name, age, createdAt: performance.now() }',
      '  validateAccount(account)',
      '  return saveAccount(account)',
      '}',
      '',
      'export const MAX_RETRIES = 5',
      'export const TIMEOUT_MS = 10_000',
    ]),
  },
  'edge/reindent.ts': {
    before: join2([
      'export const run = (items: string[]) => {',
      '  for (const item of items) {',
      '    process(item)',
      '    log(item)',
      '  }',
      '  done()',
      '}',
    ]),
    after: join2([
      'export const run = (items: string[]) => {',
      '  if (items.length > 0) {',
      '    for (const item of items) {',
      '      process(item)',
      '      log(item)',
      '    }',
      '  }',
      '  done()',
      '}',
    ]),
  },
  'edge/split-join.ts': {
    before: join2([
      'export const options = { verbose: true, retries: 3, timeout: 1000 }',
      'export const a = 1',
      'export const b = 2',
      'export const c = 3',
    ]),
    after: join2(['export const options = {', '  verbose: true,', '  retries: 3,', '  timeout: 1000,', '}', 'export const a = 1, b = 2, c = 3']),
  },
  'edge/tabs.go': {
    before: 'package main\n\nfunc main() {\n\tif ok {\n\t\tprintln("tabs")\n\t}\n}\n',
    after: 'package main\n\nfunc main() {\n\tif ok {\n\t\tprintln("tabs and more tabs")\n\t\t\tprintln("deeper")\n\t}\n}\n',
  },
  'edge/trailing-whitespace.ts': {
    before: join2(['export const a = 1', 'export const b = 2', 'export const c = 3']),
    after: join2(['export const a = 1   ', 'export const b = 2', 'export const c = 3\t']),
  },
  'edge/no-final-newline-both.txt': {
    before: 'first\nsecond\nlast line before',
    after: 'first\nsecond\nlast line after',
  },
  'edge/minified.js': {
    before: minified('+'),
    after: minified('-'),
  },
  'edge/binary.png': {
    before: png(200, 40, 40),
    after: png(40, 120, 220),
  },
}

// staged states, applied after the working tree changes (see main)
const staged = {
  // a staged rename with a content change: git shows "R" in Staged Changes
  rename: {
    from: 'edge/renamed-before.ts',
    to: 'edge/renamed-after.ts',
    before: join2(['export const name = "before"', 'export const kept = 1', 'export const alsoKept = 2']),
    after: join2(['export const name = "after"', 'export const kept = 1', 'export const alsoKept = 2']),
  },
  // staged and unstaged changes in the same file: "Index" vs "Working Tree" diffs
  partial: {
    path: 'edge/staged.ts',
    head: join2(['export const a = 1', 'export const b = 2', 'export const c = 3']),
    index: join2(['export const a = 10', 'export const b = 2', 'export const c = 3']),
    working: join2(['export const a = 10', 'export const b = 2', 'export const c = 30']),
  },
}

// ---------------------------------------------------------------------------

export const getFixtures = () => {
  const files = { ...small, ...lang }
  files['medium/service.ts'] = generate('ts', 500)
  files['medium/models.py'] = generate('py', 500)
  files['medium/handlers.go'] = generate('go', 500)
  files['medium/data.json'] = generate('json', 500)
  files['large/renderer.ts'] = generate('ts', 10_000)
  files['large/pipeline.py'] = generate('py', 10_000)
  files['large/records.json'] = generate('json', 20_000)
  // larger than the 500,000 character stdout limit that the LVCE git extension had
  files['large/huge.ts'] = generate('ts', 30_000)
  const edges = { ...edge }
  edges[staged.rename.to] = { before: staged.rename.before, after: staged.rename.after, renamedFrom: staged.rename.from }
  edges[staged.partial.path] = { before: staged.partial.head, after: staged.partial.working, index: staged.partial.index }
  return { edge: edges, files }
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'pipe' })
const commit = (cwd, message) => git(cwd, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.com', 'commit', '-q', '-m', message)

const write = (root, path, content) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

const createRepo = (root, fixtures) => {
  mkdirSync(root, { recursive: true })
  git(root, 'init', '-q', '-b', 'main')
  git(root, 'config', 'core.autocrlf', 'false')
  for (const [path, fixture] of Object.entries(fixtures)) {
    if (fixture.renamedFrom) {
      write(root, fixture.renamedFrom, fixture.before)
    } else if (fixture.before !== undefined) {
      write(root, path, fixture.before)
    }
  }
  git(root, 'add', '-A')
  commit(root, 'before')
  for (const [path, fixture] of Object.entries(fixtures)) {
    if (fixture.renamedFrom) {
      git(root, 'mv', fixture.renamedFrom, path)
      write(root, path, fixture.after)
      git(root, 'add', path)
    } else if (fixture.index !== undefined) {
      write(root, path, fixture.index)
      git(root, 'add', path)
      write(root, path, fixture.after)
    } else if (fixture.after === undefined) {
      rmSync(join(root, path))
    } else {
      write(root, path, fixture.after)
    }
  }
}

const main = () => {
  const target = process.argv[2]
  if (!target) {
    console.error('usage: node generate-fixtures.js <targetDir>')
    process.exit(1)
  }
  rmSync(target, { force: true, recursive: true })
  const fixtures = getFixtures()
  for (const [name, set] of Object.entries(fixtures)) {
    createRepo(join(target, name), set)
    const lines = (s) => (s === undefined ? 0 : s.toString().split('\n').length)
    for (const [path, { before, after }] of Object.entries(set)) {
      console.log(`${name}/${path}\t${lines(before)} -> ${lines(after)} lines`)
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
