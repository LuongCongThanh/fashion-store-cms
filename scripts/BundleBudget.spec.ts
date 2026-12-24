// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { budgetTable, measureRoutes } from './BundleBudget.ts'

const CHUNKS = { entry: 'entry();', shared: 'shared();', layout: 'layout();', view: 'view();', lazy: 'lazy();' }
const gzipBytes = (...names: (keyof typeof CHUNKS)[]) =>
  names.reduce((sum, name) => sum + gzipSync(CHUNKS[name]).length, 0)

let buildDir = ''

beforeEach(() => {
  buildDir = mkdtempSync(join(tmpdir(), 'bundle-budget-'))
  mkdirSync(join(buildDir, '.vite'))
  for (const [name, source] of Object.entries(CHUNKS)) writeFileSync(join(buildDir, `${name}.js`), source)
  const manifest = {
    'index.html': { file: 'entry.js', isEntry: true, imports: ['_shared.js'], dynamicImports: ['src/lazy.ts'] },
    '_shared.js': { file: 'shared.js' },
    'src/lazy.ts': { file: 'lazy.js' },
    'src/layouts/AppLayout.vue': { file: 'layout.js', imports: ['_shared.js', 'index.html'] },
    'src/views/HomeView.vue': { file: 'view.js', imports: ['_shared.js'] },
  }
  writeFileSync(join(buildDir, '.vite/manifest.json'), JSON.stringify(manifest))
})

afterEach(() => {
  rmSync(buildDir, { recursive: true })
})

const route = (limitKb: number, view = 'src/views/HomeView.vue') => ({
  home: { layout: 'src/layouts/AppLayout.vue', view, baselineKb: 0.05, limitKb },
})

describe('measureRoutes', () => {
  it('sums entry, layout and view with their static imports, each chunk once', () => {
    const [home] = measureRoutes(buildDir, route(1))

    expect(home?.bytes).toBe(gzipBytes('entry', 'shared', 'layout', 'view'))
  })

  it.each([
    ['one byte under the limit', 1, false],
    ['exactly at the limit', 0, false],
    ['one byte over the limit', -1, true],
  ])('compares a route %s', (_case, spare, over) => {
    const limitKb = (gzipBytes('entry', 'shared', 'layout', 'view') + spare) / 1000

    expect(measureRoutes(buildDir, route(limitKb))[0]?.over).toBe(over)
  })

  it('fails when a view is not in the build', () => {
    expect(() => measureRoutes(buildDir, route(1, 'src/views/GoneView.vue'))).toThrow('src/views/GoneView.vue')
  })
})

describe('budgetTable', () => {
  it('shows the #01 number, the current size, the limit and which route is over', () => {
    const table = budgetTable([
      { name: 'home', bytes: 214_100, baselineKb: 205.5, limitKb: 236, over: false },
      { name: 'dashboard', bytes: 375_100, baselineKb: 274.7, limitKb: 375, over: true },
    ])

    expect(table).toContain('| home | 205.5 | 214.1 | 236 | OK |')
    expect(table).toContain('| dashboard | 274.7 | 375.1 | 375 | OVER |')
  })
})
