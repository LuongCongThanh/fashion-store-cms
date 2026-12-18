import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  COMMIT_TYPES,
  SHORT_BODY_TYPES,
  changeGroup,
  changeGroupOf,
  validateTypeMatchesChanges,
  commitTypeOf,
  isDependabotCommit,
  validateCommitMessage,
  validatePullRequestBody,
} from './git-policy.mjs';

const bodyWithType = (type) => `# Pull Request

## 1. Type
- [x] ${type}

## 2. Summary
- **Thay đổi:** x.

## 3. Input / Output
### Input
- x.
### Output
- x.

## 4. Changes
- **Other:** x.

## 5. Verification
- [x] Code review: no findings
`;

test('accepts every commit type as the PR Type', () => {
  assert.equal(COMMIT_TYPES.length, 13);
  for (const type of COMMIT_TYPES) {
    assert.deepEqual(validatePullRequestBody(bodyWithType(type)), { valid: true, errors: [] }, type);
  }
});

test('reads the type from a Conventional Commits title', () => {
  assert.equal(commitTypeOf('feat(cart)!: add guest cart'), 'feat');
  assert.equal(commitTypeOf('ci: bump actions'), 'ci');
  assert.equal(commitTypeOf('Update readme'), undefined);
});

test('requires the ticked PR Type to match the title type when a title is given', () => {
  assert.equal(validatePullRequestBody(bodyWithType('ci'), { title: 'ci(workflows): add labels' }).valid, true);
  const mismatch = validatePullRequestBody(bodyWithType('chore'), { title: 'fix(tooling): pass on Windows' });
  assert.equal(mismatch.valid, false);
  assert.match(mismatch.errors.join('\n'), /"chore" must match the title type "fix"/);
  assert.equal(validatePullRequestBody(bodyWithType('docs'), { title: 'Update docs' }).valid, false);
});

test('the CLI blocks an invalid body when invoked from an alternate directory', () => {
  const policy = fileURLToPath(new URL('./git-policy.mjs', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'git-policy-'));
  try {
    const copy = join(dir, 'alternate', 'scripts', 'git-policy.mjs');
    mkdirSync(join(dir, 'alternate', 'scripts'), { recursive: true });
    copyFileSync(policy, copy);
    const bad = join(dir, 'bad.md');
    const good = join(dir, 'good.md');
    writeFileSync(bad, 'no template here');
    writeFileSync(good, bodyWithType('fix'));
    for (const script of [policy, copy]) {
      const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
      assert.equal(run('pr', bad).status, 1, script);
      assert.equal(run('pr', good).status, 0, script);
      assert.equal(run('pr', good, 'docs: x').status, 1, script);
      assert.equal(run('pr', good, 'fix: x').status, 0, script);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects AI attribution in commit messages', () => {
  const result = validateCommitMessage(
    'chore(agent): improve guardrails\n\nCo-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>\n',
  );

  assert.equal(result.valid, false);
  assert.match(result.errors.join('\n'), /AI\/tool\/agent attribution/);
});

test('rejects additional AI attribution trailer variants', () => {
  for (const trailer of ['Assisted-by: Copilot', 'Reviewed-by: Claude', 'Generated-by: Codex']) {
    assert.equal(validateCommitMessage(`chore(agent): improve guardrails\n\n${trailer}\n`).valid, false);
  }
});

test('rejects AI tool names in commit subjects and bodies', () => {
  for (const message of ['feat: update Claude integration', 'chore: refactor\n\nCopilot implementation notes']) {
    assert.equal(validateCommitMessage(message).valid, false);
  }
});

test('rejects a PR body that is missing the template sections', () => {
  const result = validatePullRequestBody('# Summary\n\nInline body');

  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 3);
});

test('accepts a template-shaped PR body', () => {
  const body = `# Pull Request

## 1. Type
- [x] chore

## 2. Summary
- **Thay đổi:** Thêm validator Git/PR.
- **Lý do:** Các guardrail sử dụng cùng quy tắc.
- **Kết quả:** Commit và PR được kiểm tra trước khi tạo.

## 3. Input / Output
### Input
- PR hoặc commit mới.

### Output
- Exit code xác nhận hợp lệ hoặc lỗi cụ thể.

## 4. Changes
- **Configuration:** Thêm validator dùng chung.

## 5. Verification
- [x] Unit tests: passed
- [x] Code review: passed with no findings

## 6. Reviewer Notes
- **Breaking Changes:** Không.

## 7. References
- **Related PR:** không.
`;

  assert.deepEqual(validatePullRequestBody(body), { valid: true, errors: [] });
});

test('a chore/docs-style PR may keep only sections 1, 2 and 5; a feat/fix PR may not', () => {
  const short = (type) =>
    `# Pull Request\n\n## 1. Type\n\n- [x] ${type}\n\n## 2. Summary\n\n- **Thay đổi:** x\n\n## 5. Verification\n\n- [x] Code review: no findings\n`;
  for (const type of SHORT_BODY_TYPES) {
    assert.deepEqual(validatePullRequestBody(short(type), { title: `${type}: x` }), { valid: true, errors: [] }, type);
  }
  assert.deepEqual(validatePullRequestBody(short('docs')), { valid: true, errors: [] });
  const feat = validatePullRequestBody(short('feat'), { title: 'feat(cart): x' });
  assert.equal(feat.valid, false);
  assert.ok(feat.errors.includes('Missing required section: ## 3. Input / Output'));
  assert.equal(validatePullRequestBody(short('fix')).valid, false);
});

test('sorts changed files into change groups and takes the heaviest', () => {
  assert.equal(changeGroupOf('docs/plan/README.md'), 'docs');
  assert.equal(changeGroupOf('.delivery/17-03/state.json'), 'docs');
  assert.equal(changeGroupOf('.delivery/evidence/17-03/verify.log'), 'docs');
  assert.equal(changeGroupOf('.github/workflows/ci.yml'), 'ci');
  assert.equal(changeGroupOf('scripts/check-docs.ts'), 'tooling');
  assert.equal(changeGroupOf('.claude/hooks/agent-guard.test.ts'), 'tooling');
  assert.equal(changeGroupOf('src/cart/cart.test.tsx'), 'test');
  assert.equal(changeGroupOf('e2e/checkout.spec.ts'), 'test');
  assert.equal(changeGroupOf('src/cart/cart.ts'), 'code');
  assert.equal(changeGroupOf('package.json'), 'code');
  assert.equal(changeGroup(['README.md', '.github/workflows/ci.yml']), 'ci');
  assert.equal(changeGroup(['README.md', 'src/a.ts']), 'code');
  assert.equal(changeGroup([]), 'docs');
});

// Luật trong delivery.config.json → gate.verification là nơi delivering-tickets bắt buộc check theo đường dẫn.
// Chúng phải đòi đúng các script của change group mỗi file (docs/agents/git-flow.md mục 9), cộng agents:check
// cho mọi file skill như CLAUDE.md yêu cầu. Regex của dt (crate regex của Rust) không có lookahead, nên vài
// đường dẫn hiếm được đòi chặt hơn: chấp nhận được, miễn không bao giờ thiếu check.
const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const DELIVERY_CONFIG = JSON.parse(readFileSync(join(REPO_ROOT, 'delivery.config.json'), 'utf8'));
const VERIFICATION_RULES = DELIVERY_CONFIG.gate.verification.map(({ pattern, check }) => ({ pattern: new RegExp(pattern), check }));
const checksRequiredFor = (file) => [...new Set(VERIFICATION_RULES.filter(({ pattern }) => pattern.test(file)).map(({ check }) => check))].sort();

test('gate.verification requires exactly the scripts of each change group, never fewer', () => {
  const scriptsOfGroup = {
    docs: [],
    ci: ['git-policy:test'],
    test: ['test'],
    tooling: ['agents:check', 'git-policy:test', 'test'],
    code: ['agents:check', 'build', 'format', 'git-policy:test', 'test'],
  };
  const expected = (file) => {
    const scripts = new Set(scriptsOfGroup[changeGroupOf(file)]);
    if (/^\.(agents|claude|github)\/skills\//.test(file)) scripts.add('agents:check');
    return [...scripts].sort();
  };
  const required = (file) =>
    checksRequiredFor(file)
      .filter((check) => check.startsWith('script:') && check !== 'script:contract-diff')
      .map((check) => check.slice('script:'.length));
  const describe = (file) => `${file}: rules ${required(file).join(',') || '-'}, group ${changeGroupOf(file)} ${expected(file).join(',') || '-'}`;

  const tracked = spawnSync('git', ['ls-files'], { cwd: REPO_ROOT, encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  assert.ok(tracked.length > 100, 'git ls-files listed the repository');
  const exact = [
    ...tracked,
    'src/a.ts',
    'src/ab.spec.ts',
    'src/modules/x/x.test.tsx',
    'src/modules/x/Abc.vue',
    'src/modules/x/x.spect.ts',
    'src/modules/x/x.tests.ts',
    'src/assets/a.avif',
    'public/manifest.webmanifest',
    'eslint.config.spec.ts',
    'vite.config.mts',
    'LICENSE',
    'Dockerfile',
    'netlify.toml',
    '.husky/pre-push',
    'scripts/hooks/hook.spec.ts',
    'scripts/ab',
    '.github/a',
    '.github/CHANGELOG.MD',
    '.agents/skills/x/SKILL.md',
    '.github/skills/x/SKILL.md',
    'e2e/MockApi.ts',
    'docs/X.MD',
    'docs/x',
    'docs/supporting/archive/x.json',
  ];
  assert.deepEqual(exact.filter((file) => required(file).join() !== expected(file).join()).map(describe), []);

  // Chặt hơn change group, vì regex không loại được: .mdx, file trong thư mục test/ hoặc e2e/ không phải code.
  const stricter = ['docs/x.mdx', 'src/test/setup.ts', 'e2e/README.md'];
  const missing = (file) => expected(file).filter((script) => !required(file).includes(script));
  assert.deepEqual(stricter.filter((file) => missing(file).length > 0).map(describe), []);
});

test('gate.verification asks for E2E on routes, views and E2E files, and the contract diff where the contract is pinned', () => {
  for (const file of ['e2e/orders.spec.ts', 'src/app/router/index.ts', 'src/modules/orders/OrderDetailView.vue', 'src/modules/orders/orders.routes.ts']) {
    assert.ok(checksRequiredFor(file).includes('e2e'), file);
  }
  for (const file of ['src/modules/orders/useOrders.ts', 'docs/a.md']) assert.ok(!checksRequiredFor(file).includes('e2e'), file);
  for (const file of ['src/shared/api/generated/api.generated.ts', 'scripts/GenApi.ts', '.env.development']) {
    assert.ok(checksRequiredFor(file).includes('script:contract-diff'), file);
  }
  assert.ok(!checksRequiredFor('src/modules/orders/useOrders.ts').includes('script:contract-diff'));
});

test('a docs PR changes only docs and a test PR only tests and docs', () => {
  assert.equal(validateTypeMatchesChanges('docs(plan): x', ['docs/a.md', 'README.md']).valid, true);
  assert.equal(validateTypeMatchesChanges('docs(plan): x', ['docs/a.md', 'src/a.ts']).valid, false);
  assert.equal(validateTypeMatchesChanges('test(cart): x', ['src/a.test.ts', 'docs/a.md']).valid, true);
  assert.equal(validateTypeMatchesChanges('test(cart): x', ['src/a.ts']).valid, false);
  assert.equal(validateTypeMatchesChanges('test(tooling): x', ['scripts/hooks/hook-parity.spec.ts']).valid, true);
  assert.equal(validateTypeMatchesChanges('test(tooling): x', ['scripts/hooks/run.ts']).valid, false);
  assert.equal(validateTypeMatchesChanges('docs(x): x', ['scripts/a.spec.ts']).valid, false);
  assert.equal(validateTypeMatchesChanges('chore(config): x', ['src/a.ts']).valid, true);
});

test('accepts the template without an optional section 6', () => {
  const body = `# Pull Request

## 1. Type
- [x] fix

## 2. Summary
- **Thay đổi:** Sửa validator.

## 3. Input / Output
### Input
- PR body.
### Output
- Validation result.

## 4. Changes
- **Other:** Validator.

## 5. Verification
- [x] Code review: no findings
`;

  assert.deepEqual(validatePullRequestBody(body), { valid: true, errors: [] });
});

const DEPENDABOT_SIGNOFF = 'Signed-off-by: dependabot[bot] <support@github.com>';

test('recognises Dependabot commits, including squash-merged ones', () => {
  for (const message of [
    `chore(deps): bump openai from 4.52.0 to 4.53.0\n\nBumps openai.\n\n${DEPENDABOT_SIGNOFF}\n`,
    `chore(deps-dev): bump vitest from 3.0.0 to 3.1.0 (#140)\r\n\r\n${DEPENDABOT_SIGNOFF}\r\n`,
    `ci(deps): bump the actions-minor-patch group with 2 updates\n\n${DEPENDABOT_SIGNOFF}`,
  ]) {
    assert.equal(isDependabotCommit(message), true, message);
  }
});

test('does not treat other commits as Dependabot commits', () => {
  for (const message of [
    'chore(deps): bump openai from 4.52.0 to 4.53.0',
    `feat: update Claude integration\n\n${DEPENDABOT_SIGNOFF}`,
    `chore(deps): update lockfile\n\n${DEPENDABOT_SIGNOFF}`,
    '',
  ]) {
    assert.equal(isDependabotCommit(message), false, message);
  }
});
