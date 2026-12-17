// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { findMirrorProblems } from './CheckAgents.ts'

let root = ''

function write(path: string, content: string) {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

function skill(dir: string, name: string, body = 'body') {
  write(`${dir}/${name}/SKILL.md`, `# ${name}\n${body}\n`)
  write(`${dir}/${name}/ref/NOTES.md`, 'notes\n')
}

function setup() {
  root = mkdtempSync(join(tmpdir(), 'check-agents-'))
  skill('.agents/skills', 'feature')
}

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('findMirrorProblems', () => {
  it('passes when every mirror matches its source, CRLF included', () => {
    setup()
    skill('.claude/skills', 'feature')
    write('.github/skills/feature/SKILL.md', '# feature\r\nbody\r\n')
    write('.github/skills/feature/ref/NOTES.md', 'notes\n')
    expect(findMirrorProblems(root, new Set(), new Set())).toEqual([])
  })

  it('reports changed, missing and extra files', () => {
    setup()
    skill('.claude/skills', 'feature', 'edited only in the mirror')
    rmSync(join(root, '.claude/skills/feature/ref/NOTES.md'))
    write('.claude/skills/feature/EXTRA.md', 'x\n')
    expect(findMirrorProblems(root, new Set(), new Set())).toEqual([
      '.claude/skills/feature: thiếu ref/NOTES.md',
      '.claude/skills/feature: thừa EXTRA.md',
      '.claude/skills/feature: SKILL.md khác nguồn',
    ])
  })

  it('reports a mirror with no source skill', () => {
    setup()
    skill('.github/skills', 'orphan')
    expect(findMirrorProblems(root, new Set(), new Set())).toEqual([
      '.github/skills/orphan: không có skill nguồn .agents/skills/orphan',
    ])
  })

  it('rejects a symlinked repo skill but ignores a symlinked vendored skill', () => {
    setup()
    skill('.agents/skills', 'tdd')
    write('.claude/skills/feature', '../../.agents/skills/feature')
    write('.claude/skills/tdd', '../../.agents/skills/tdd')
    const symlinks = new Set(['.claude/skills/feature', '.claude/skills/tdd'])
    expect(findMirrorProblems(root, symlinks, new Set(['tdd']))).toEqual([
      '.claude/skills/feature: là symlink; dùng bản copy thật của .agents/skills/feature',
    ])
  })
})
