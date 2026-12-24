// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { iconResponse } from '../e2e/quality/Icons.ts'
import { fixedPairs, newViolations, toFound } from '../e2e/quality/KnownViolations.ts'
import { baselineNames, SCREENS } from '../e2e/quality/Screens.ts'
import { qualitySummary } from '../e2e/quality/SummaryReporter.ts'

describe('iconResponse', () => {
  it('serves the requested icons from the installed package', () => {
    const response = iconResponse(new URL('https://api.iconify.design/lucide.json?icons=boxes,mail'))

    expect(Object.keys(response.icons)).toEqual(['boxes', 'mail'])
    expect(response.icons.boxes?.body).toContain('<path')
    expect(response.not_found).toEqual([])
  })

  it('lists an unknown icon as not found', () => {
    const response = iconResponse(new URL('https://api.iconify.design/lucide.json?icons=mail,no-such-icon'))

    expect(Object.keys(response.icons)).toEqual(['mail'])
    expect(response.not_found).toEqual(['no-such-icon'])
  })
})

const BADGE = '#fe9a00 on #fff5e6'
const HEADER = '#62748e on #f1f5f9'
const contrast = (...pairs: string[]) => ({
  rule: 'color-contrast',
  elements: pairs.map((colors) => ({ html: '<span>', colors })),
})

describe('toFound', () => {
  it('names the colour pair of a contrast violation', () => {
    const data = { fgColor: '#fe9a00', bgColor: '#fff5e6', contrastRatio: 1.97 }

    expect(toFound({ id: 'color-contrast', nodes: [{ html: '<span>', any: [{ data }] }] })).toEqual(contrast(BADGE))
  })

  it.each([
    ['no check data', []],
    ['no colours', [{ data: {} }]],
  ])('marks a contrast violation with %s as unknown', (_case, any) => {
    expect(toFound({ id: 'color-contrast', nodes: [{ html: '<span>', any }] })).toEqual(contrast('unknown colours'))
  })

  it('keeps only the HTML for another rule', () => {
    expect(toFound({ id: 'button-name', nodes: [{ html: '<button>', any: [] }] })).toEqual({
      rule: 'button-name',
      elements: [{ html: '<button>' }],
    })
  })
})

describe('newViolations', () => {
  const accountMenu = '<button type="button" aria-label="Menu tài khoản" class="rounded-md">'
  const mislabelled = (...elements: string[]) => [
    { rule: 'label-content-name-mismatch', elements: elements.map((html) => ({ html })) },
  ]

  it.each([
    ['nothing was found', [], []],
    ['only known colour pairs fail', [contrast(BADGE, BADGE, HEADER)], [BADGE, HEADER]],
  ])('returns nothing when %s', (_case, found, known) => {
    expect(newViolations(found, known)).toEqual([])
  })

  it('returns a new colour pair even when fewer elements fail than before', () => {
    expect(newViolations([contrast(BADGE, '#aaaaaa on #ffffff')], [BADGE, HEADER])).toEqual([
      'color-contrast: #aaaaaa on #ffffff, 1 elements',
    ])
  })

  it('returns a contrast violation whose colours are unknown', () => {
    expect(newViolations([contrast('unknown colours')], [BADGE])).toEqual(['color-contrast: unknown colours, 1 elements'])
  })

  it('returns a rule that is not recorded', () => {
    const found = [contrast(BADGE), { rule: 'button-name', elements: [{ html: '<button>' }] }]

    expect(newViolations(found, [BADGE])).toEqual(['button-name: 1 elements'])
  })

  it('accepts the recorded name mismatch of the account menu', () => {
    expect(newViolations(mislabelled(accountMenu), [])).toEqual([])
  })

  it.each([
    ['another element', [accountMenu, '<button aria-label="Đóng">Huỷ</button>']],
    ['a second account menu', [accountMenu, accountMenu]],
  ])('returns the name mismatch of %s', (_case, elements) => {
    expect(newViolations(mislabelled(...elements), [])).toEqual(['label-content-name-mismatch: 1 elements'])
  })

  it('returns another rule broken by the account menu', () => {
    expect(newViolations([{ rule: 'button-name', elements: [{ html: accountMenu }] }], [])).toEqual([
      'button-name: 1 elements',
    ])
  })
})

describe('fixedPairs', () => {
  it('returns the known pairs that no longer fail', () => {
    expect(fixedPairs([contrast(BADGE)], [BADGE, HEADER])).toEqual([HEADER])
  })

  it('returns nothing while every known pair still fails', () => {
    expect(fixedPairs([contrast(BADGE, HEADER)], [BADGE, HEADER])).toEqual([])
  })
})

describe('qualitySummary', () => {
  it('names every red test', () => {
    const summary = qualitySummary([
      { title: 'TC-A', status: 'passed' },
      { title: 'TC-B', status: 'failed' },
      { title: 'TC-C', status: 'timedOut' },
      { title: 'TC-D', status: 'skipped' },
    ])

    expect(summary).toContain('1 passed, 2 red, 1 skipped')
    expect(summary).toContain('- TC-B\n- TC-C')
    expect(summary).not.toContain('TC-A')
  })

  it('has no list of red tests when nothing is red', () => {
    expect(qualitySummary([{ title: 'TC-A', status: 'passed' }])).toBe('UI quality suite: 1 passed, 0 red, 0 skipped\n')
  })

  it('shows an error raised outside the tests', () => {
    expect(qualitySummary([], ['Error: the build failed'])).toContain('- Error: the build failed')
  })
})

describe('screenshot matrix', () => {
  const names = SCREENS.flatMap(baselineNames)

  it('covers 40 combinations with a unique name each', () => {
    expect(names).toHaveLength(40)
    expect(new Set(names).size).toBe(40)
  })

  it('covers every screen in both themes and leaves the mobile menu out at 1280px', () => {
    expect(names).toContain('login-1280-dark')
    expect(names).toContain('app-shell-mobile-768-light')
    expect(names.filter((name) => name.startsWith('app-shell-mobile-1280'))).toEqual([])
  })
})

describe('report-only gate', () => {
  const readWorkflow = (name: string) => readFileSync(`.github/workflows/${name}`, 'utf8')

  it('stays out of the required E2E run, which keeps the layout specs', () => {
    const output = execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list'], {
      encoding: 'utf8',
    })

    expect(output).not.toMatch(/quality|TC-(AXE|BUD|FIX|VIS)-/)
    expect(output).toContain('OrderDetail.spec.ts')
    expect(output).toContain('ProductEditor.spec.ts')
  }, 30_000)

  it('is not called by the required CI workflow', () => {
    expect(readWorkflow('ci.yml')).not.toContain('test:quality')
  })

  it('runs each check once, so a check that is red and then green stays visible', () => {
    const config = readFileSync('playwright.quality.config.ts', 'utf8')

    expect(config).toMatch(/^ {2}retries: 0,$/m)
  })

  it('never fails its own job when a quality check is red', () => {
    const steps = readWorkflow('ui-quality.yml').split(/^ {6}- /m)
    const checks = steps.filter((step) => step.includes('npm run test:quality'))

    expect(checks).toHaveLength(1)
    expect(checks[0]).toMatch(/^ {8}continue-on-error: true$/m)
  })
})
