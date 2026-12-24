import { appendFileSync } from 'node:fs'

import type { Reporter, TestCase, TestError, TestResult } from '@playwright/test/reporter'

interface TestOutcome {
  title: string
  status: TestResult['status']
}

/** Tóm tắt một lần chạy: số lượng và tên từng test đỏ, để lỗi mới không lẫn với test đỏ đã biết. */
export function qualitySummary(tests: TestOutcome[], errors: string[] = []): string {
  const passed = tests.filter(({ status }) => status === 'passed').length
  const skipped = tests.filter(({ status }) => status === 'skipped').length
  const red = tests.filter(({ status }) => status !== 'passed' && status !== 'skipped').map(({ title }) => title)
  const lines = [...red, ...errors].map((line) => `- ${line}`)
  const counts = `UI quality suite: ${passed} passed, ${red.length} red, ${skipped} skipped\n`
  return lines.length ? `${counts}\n${lines.join('\n')}\n` : counts
}

/** Ghi tóm tắt vào step summary của GitHub Actions; chạy ở máy thì không làm gì. */
export default class SummaryReporter implements Reporter {
  private readonly tests: TestOutcome[] = []
  private readonly errors: string[] = []

  onTestEnd({ title }: TestCase, { status }: TestResult) {
    this.tests.push({ title, status })
  }

  onError({ message }: TestError) {
    this.errors.push((message ?? 'unknown error').split('\n')[0] ?? '')
  }

  onEnd() {
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${qualitySummary(this.tests, this.errors)}\n`)
  }

  printsToStdio() {
    return false
  }
}
