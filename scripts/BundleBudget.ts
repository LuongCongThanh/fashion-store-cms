import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

export interface RouteBudget {
  layout: string
  view: string
  /** Số đo ở ticket 01 (baseline.md), KB gzip. */
  baselineKb: number
  limitKb: number
}

export interface RouteSize {
  name: string
  bytes: number
  baselineKb: number
  limitKb: number
  over: boolean
}

type Manifest = Record<string, { file: string; imports?: string[]; isEntry?: boolean }>

/** Tổng JS gzip mà mỗi route phải tải trước khi hiện: entry, layout, view và mọi chunk chúng import tĩnh. */
export function measureRoutes(buildDir: string, budgets: Record<string, RouteBudget>): RouteSize[] {
  const manifest = JSON.parse(readFileSync(join(buildDir, '.vite/manifest.json'), 'utf8')) as Manifest
  const entry = Object.keys(manifest).find((key) => manifest[key]?.isEntry)
  if (!entry) throw new Error(`No entry chunk in the manifest of ${buildDir}`)

  return Object.entries(budgets).map(([name, { layout, view, baselineKb, limitKb }]) => {
    const files = new Set<string>()
    const seen = new Set<string>()
    const visit = (key: string) => {
      if (seen.has(key)) return
      seen.add(key)
      const chunk = manifest[key]
      if (!chunk) throw new Error(`${key} is not in the build manifest`)
      files.add(chunk.file)
      chunk.imports?.forEach(visit)
    }
    for (const key of [entry, layout, view]) visit(key)

    const bytes = [...files].reduce((sum, file) => sum + gzipSync(readFileSync(join(buildDir, file))).length, 0)
    return { name, bytes, baselineKb, limitKb, over: bytes > Math.round(limitKb * 1000) }
  })
}

/** Bảng Markdown cho report và step summary của CI. */
export function budgetTable(sizes: RouteSize[]): string {
  const rows = sizes.map(
    ({ name, bytes, baselineKb, limitKb, over }) =>
      `| ${name} | ${baselineKb} | ${(bytes / 1000).toFixed(1)} | ${limitKb} | ${over ? 'OVER' : 'OK'} |`,
  )
  return ['| Route | #01 (KB gzip) | Now | Limit | Result |', '| --- | --- | --- | --- | --- |', ...rows].join('\n')
}
