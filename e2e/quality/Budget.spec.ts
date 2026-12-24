import { appendFileSync, readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'

import { BUILD_DIR } from '../../playwright.quality.config.ts'
import { budgetTable, measureRoutes } from '../../scripts/BundleBudget.ts'

import type { RouteBudget } from '../../scripts/BundleBudget.ts'

test('TC-BUD-001: every route loads no more JavaScript than its budget', async () => {
  const budgets = JSON.parse(readFileSync('scripts/bundle-budget.json', 'utf8')) as Record<string, RouteBudget>
  const sizes = measureRoutes(BUILD_DIR, budgets)
  const table = budgetTable(sizes)
  await test.info().attach('bundle-budget.md', { body: table, contentType: 'text/markdown' })
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`)

  expect(
    sizes.filter(({ over }) => over),
    table,
  ).toEqual([])
})
