// Kiểm mirror skill (`npm run agents:check`, pre-commit gọi khi script có): mỗi skill trong
// `.claude/skills/` và `.github/skills/` phải khớp từng byte với nguồn ở `.agents/skills/`.
// Skill của repo (không có trong `skills-lock.json`) không được là symlink: với `core.symlinks=false`
// git checkout symlink thành file văn bản và agent không nạp được skill.
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const SOURCE = '.agents/skills'
export const MIRRORS = ['.claude/skills', '.github/skills']

/** Đường dẫn tương đối (dấu `/`) của mọi file trong một thư mục, đệ quy, đã sắp xếp. */
function filesUnder(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name
      return entry.isDirectory() ? filesUnder(join(dir, entry.name), rel) : [rel]
    })
    .sort()
}

/** So nội dung, bỏ qua khác biệt CRLF/LF do checkout trên Windows. */
function sameContent(a: string, b: string): boolean {
  const normalize = (file: string) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  return normalize(a) === normalize(b)
}

/**
 * @param symlinks đường dẫn mirror git lưu là symlink (mode 120000), vd. `.claude/skills/ship-pr`
 * @param vendored tên skill cài từ nguồn ngoài (`skills-lock.json`); symlink của chúng được bỏ qua
 */
export function findMirrorProblems(root: string, symlinks: Set<string>, vendored: Set<string>): string[] {
  const problems: string[] = []
  for (const mirror of MIRRORS) {
    const mirrorDir = resolve(root, mirror)
    if (!existsSync(mirrorDir)) continue
    for (const name of readdirSync(mirrorDir).sort()) {
      const rel = `${mirror}/${name}`
      const source = resolve(root, SOURCE, name)
      if (!existsSync(source)) {
        problems.push(`${rel}: không có skill nguồn ${SOURCE}/${name}`)
        continue
      }
      const target = resolve(mirrorDir, name)
      // Git lưu là symlink mà working tree không có thư mục thật (kể cả khi đã thay bằng bản copy chưa stage).
      const stat = lstatSync(target)
      if (stat.isSymbolicLink() || (symlinks.has(rel) && !stat.isDirectory())) {
        if (!vendored.has(name)) problems.push(`${rel}: là symlink; dùng bản copy thật của ${SOURCE}/${name}`)
        continue
      }
      if (!stat.isDirectory()) {
        problems.push(`${rel}: không phải thư mục skill`)
        continue
      }
      const expected = filesUnder(source)
      const actual = filesUnder(target)
      for (const file of expected.filter((f) => !actual.includes(f))) problems.push(`${rel}: thiếu ${file}`)
      for (const file of actual.filter((f) => !expected.includes(f))) problems.push(`${rel}: thừa ${file}`)
      for (const file of expected.filter((f) => actual.includes(f))) {
        if (!sameContent(join(source, file), join(target, file))) problems.push(`${rel}: ${file} khác nguồn`)
      }
    }
  }
  return problems
}

function gitSymlinks(root: string): Set<string> {
  const out = execFileSync('git', ['ls-files', '-s', '--', ...MIRRORS], { cwd: root, encoding: 'utf8' })
  return new Set(
    out
      .split('\n')
      .filter((line) => line.startsWith('120000 '))
      .map((line) => line.split('\t')[1] ?? ''),
  )
}

function vendoredSkills(root: string): Set<string> {
  const lock = resolve(root, 'skills-lock.json')
  if (!existsSync(lock)) return new Set()
  return new Set(Object.keys((JSON.parse(readFileSync(lock, 'utf8')) as { skills?: object }).skills ?? {}))
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(process.argv[2] ?? process.cwd())
  const problems = findMirrorProblems(root, gitSymlinks(root), vendoredSkills(root))
  if (problems.length > 0) {
    console.error(`Mirror skill lệch nguồn (${problems.length}):\n${problems.map((p) => `- ${p}`).join('\n')}`)
    process.exit(1)
  }
  process.stdout.write('Kiểm tra mirror skill: khớp nguồn.\n')
}
