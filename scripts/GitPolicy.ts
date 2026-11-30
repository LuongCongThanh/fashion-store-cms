// Chặn tên AI tool/model và AI attribution trong Git history và PR (CONTRIBUTING.md, mục "Không ghi AI attribution").
// Mẫu regex nằm ở scripts/ai-reference/*.ere để `commitlint.config.ts` và `scripts/check-pr-body.sh` dùng chung một nguồn.
import { readFileSync } from 'node:fs'

const pattern = (name: string) =>
  new RegExp(readFileSync(new URL(`./ai-reference/${name}.ere`, import.meta.url), 'utf8').trim(), 'i')

/** Tên AI tool/model, ví dụ `Claude`, `Copilot`. Áp dụng cho commit message và tiêu đề PR. */
const AI_NAME = pattern('names')
/** Dòng ghi công cho AI, ví dụ `Co-Authored-By: …`, `Generated with …`. Áp dụng cho cả body PR. */
const AI_ATTRIBUTION = pattern('attribution')

/** Commit message và tiêu đề PR: không tên AI, không attribution. */
export function findAiReference(text: string): string | undefined {
  return (AI_ATTRIBUTION.exec(text) ?? AI_NAME.exec(text))?.[0]
}

/** Body PR: chỉ chặn attribution, vì body được phép nhắc đường dẫn như `.claude/skills/`. */
export function findAiAttribution(text: string): string | undefined {
  return AI_ATTRIBUTION.exec(text)?.[0]
}

// Commit Dependabot (kể cả sau khi squash vào `dev`) mang release notes của bên thứ ba,
// có thể nhắc tên công cụ AI, nên được bỏ qua như ở Backend.
const DEPENDABOT_HEADER = /^chore\(deps(-dev)?\): bump /
const DEPENDABOT_SIGNOFF = /^Signed-off-by: dependabot\[bot\] <support@github\.com>$/m

export function isDependabotCommit(message: string): boolean {
  const normalized = message.replace(/\r/g, '')
  return DEPENDABOT_HEADER.test(normalized) && DEPENDABOT_SIGNOFF.test(normalized)
}
