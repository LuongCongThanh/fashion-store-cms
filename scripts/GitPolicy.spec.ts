// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { findAiAttribution, findAiReference, isDependabotCommit } from './GitPolicy.ts'

describe('findAiReference (commit message, tiêu đề PR)', () => {
  it.each([
    'docs(docs): refresh inventory\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
    'feat(ui): add table\n\nGenerated with Claude Code',
    'chore(config): sync Copilot instructions',
    'fix(api): retry refresh\n\nAssisted-by: an AI assistant',
    'docs: ai-generated summary',
  ])('chặn %j', (message) => {
    expect(findAiReference(message)).toBeDefined()
  })

  it.each([
    'feat(products): add server-side pagination to product table',
    'fix(ui): show pointer cursor on table rows',
    'fix(orders): keep draft\n\nCo-authored-by: Thanh <thanh@example.com>',
    'chore(config): sync guidance for every agent',
  ])('cho qua %j', (message) => {
    expect(findAiReference(message)).toBeUndefined()
  })
})

describe('findAiAttribution (body PR)', () => {
  it('chặn dòng ghi công AI', () => {
    expect(findAiAttribution('Body\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)')).toBeDefined()
  })

  it('cho phép nhắc đường dẫn cấu hình agent', () => {
    expect(findAiAttribution('Cập nhật `.claude/skills/ship-pr/SKILL.md` và `.github/skills/`')).toBeUndefined()
  })
})

describe('isDependabotCommit', () => {
  it('nhận commit Dependabot đã ký', () => {
    expect(
      isDependabotCommit(
        'chore(deps): bump vite from 7.0.0 to 7.1.0\n\nRelease notes nhắc Copilot.\n\nSigned-off-by: dependabot[bot] <support@github.com>',
      ),
    ).toBe(true)
  })

  it('không bỏ qua commit thường giả dạng tiêu đề Dependabot', () => {
    expect(isDependabotCommit('chore(deps): bump vite\n\nCo-Authored-By: Claude')).toBe(false)
  })
})
