// Kiểm tra link và anchor trong mọi file Markdown của repo (`npm run docs:check`).
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path'

const ROOT = resolve(process.argv[2] ?? process.cwd())

/** Skill cài từ nguồn ngoài (`skills-lock.json`) không sửa ở repo này nên không kiểm. */
function vendoredSkillDirs(): string[] {
  const lock = resolve(ROOT, 'skills-lock.json')
  if (!existsSync(lock)) return []
  const names = Object.keys((JSON.parse(readFileSync(lock, 'utf8')) as { skills?: object }).skills ?? {})
  return names.flatMap((name) => ['.agents', '.claude', '.github'].map((dir) => `${dir}/skills/${name}/`))
}

function markdownFiles(): string[] {
  const vendored = vendoredSkillDirs()
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], {
    cwd: ROOT,
    encoding: 'utf8',
  })
  return out
    .split('\n')
    .filter((file) => file && !file.startsWith('node_modules/') && existsSync(resolve(ROOT, file)))
    .filter((file) => !vendored.some((dir) => file.startsWith(dir)))
    // Tài liệu làm việc của delivering-tickets (ADR 0007): bản ghi theo phiên, `dt check-report` kiểm riêng.
    .filter((file) => !file.startsWith('.delivery/'))
}

/** Tài liệu lịch sử có thể giữ đường dẫn sibling; tài liệu hiện hành phải dùng URL ổn định. */
function isHistoricalDocument(source: string): boolean {
  const file = relative(ROOT, source).split(sep).join('/')
  return (
    file.startsWith('docs/supporting/archive/') ||
    file.startsWith('docs/supporting/plan/tasks/done/') ||
    file.startsWith('docs/supporting/plan/tasks/wontfix/')
  )
}

function withoutFencedCode(text: string): string {
  return text.replace(/^ {0,3}(```|~~~)[^\n]*\n[\s\S]*?^ {0,3}\1\s*$/gm, '')
}

function withoutCode(text: string): string {
  return withoutFencedCode(text).replace(/`[^`\n]*`/g, '')
}

function githubSlug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

const anchorCache = new Map<string, Set<string>>()

function anchorsOf(file: string): Set<string> {
  const cached = anchorCache.get(file)
  if (cached) return cached
  const found = new Set<string>()
  const counts = new Map<string, number>()
  for (const line of withoutFencedCode(readFileSync(file, 'utf8')).split(/\r?\n/)) {
    const heading = /^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line)?.[1]
    if (!heading) continue
    const base = githubSlug(heading)
    const count = counts.get(base) ?? 0
    counts.set(base, count + 1)
    found.add(count === 0 ? base : `${base}-${count}`)
  }
  anchorCache.set(file, found)
  return found
}

function targetsOf(text: string): string[] {
  const clean = withoutCode(text)
  const targets: string[] = []
  for (const match of clean.matchAll(/!?\[[^\]]*\]\(<?([^\s)>]+)>?(?:\s+['"][^)]*['"])?\)/g)) {
    if (match[1]) targets.push(match[1])
  }
  for (const match of clean.matchAll(/^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)>?/gm)) {
    if (match[1]) targets.push(match[1])
  }
  return targets
}

function check(): string[] {
  const problems: string[] = []
  for (const file of markdownFiles()) {
    const source = resolve(ROOT, file)
    for (const raw of targetsOf(readFileSync(source, 'utf8'))) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(raw)) continue
      let decoded: string
      try {
        decoded = decodeURI(raw)
      } catch {
        problems.push(`${file}: URL encoding sai trong ${raw}`)
        continue
      }
      const hash = decoded.indexOf('#')
      const path = hash === -1 ? decoded : decoded.slice(0, hash)
      const fragment = hash === -1 ? '' : decodeURIComponent(decoded.slice(hash + 1)).toLowerCase()
      const target = path === '' ? source : resolve(dirname(source), path)
      const outside = relative(ROOT, target)
      if (outside === '..' || outside.startsWith(`..${sep}`) || isAbsolute(outside)) {
        if (isHistoricalDocument(source)) continue
        problems.push(`${file}: không thể dùng liên kết tương đối ra ngoài repo: ${raw}`)
        continue
      }
      if (!existsSync(target)) {
        problems.push(`${file}: không tìm thấy ${raw}`)
        continue
      }
      if (fragment && statSync(target).isFile() && extname(target).toLowerCase() === '.md') {
        if (!anchorsOf(target).has(fragment)) problems.push(`${file}: không có anchor #${fragment} trong ${relative(ROOT, target)}`)
      }
    }
  }
  return problems
}

const problems = check()
if (problems.length > 0) {
  console.error(`Kiểm tra tài liệu thất bại (${problems.length}):\n${problems.map((p) => `- ${p}`).join('\n')}`)
  process.exit(1)
}
process.stdout.write('Kiểm tra tài liệu: không có link hoặc anchor gãy.\n')
