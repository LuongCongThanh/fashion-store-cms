// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterAll, describe, expect, it } from 'vitest';

// Copilot đọc .claude/settings.json nhưng bỏ qua `args` của hook. Hook dùng `command: "node"`
// cùng `args: [script]` sẽ chạy `node` trống; Node parse hook payload từ stdin như JavaScript
// rồi thoát mã 1 ("hook errored"), khiến Copilot chặn mọi tool call.
// Trong workspace VS Code nhiều root, CLAUDE_PROJECT_DIR cũng chỉ trỏ đến một thư mục dùng chung
// cho hook của mọi folder; vì vậy hook không được phụ thuộc vào biến này.

type HookEntry = { type: string; command: string; args?: unknown };
type HookGroup = { matcher?: string; hooks: HookEntry[] };

const root = fileURLToPath(new URL('..', import.meta.url));
const launcher = join(root, 'scripts/RunHook.cjs');
const settings = JSON.parse(readFileSync(join(root, '.claude/settings.json'), 'utf8')) as {
  hooks: Record<string, HookGroup[]>;
};
const registered = Object.entries(settings.hooks).flatMap(([event, groups]) =>
  groups.flatMap((group) => group.hooks.map((hook) => ({ event, matcher: group.matcher, hook }))),
);
const otherFolder = mkdtempSync(join(tmpdir(), 'other-workspace-folder-'));
afterAll(() => {
  rmSync(otherFolder, { recursive: true, force: true });
});

const scriptOf = (command: string) => /RunHook\.cjs'\)\('([^']+)'\)/.exec(command)?.[1] ?? '';

// Gọi an toàn cho từng event; thao tác sửa/đọc chỉ nhắm đến file đã được format.
function harmlessPayload(event: string) {
  const file = join(root, '.claude/settings.json');
  if (event === 'Stop') return { hook_event_name: event, cwd: root, stop_reason: 'end_turn', stop_hook_active: true };
  if (event === 'PostToolUse') return { hook_event_name: event, cwd: root, tool_name: 'Edit', tool_input: { file_path: file } };
  return { hook_event_name: event, cwd: root, tool_name: 'Bash', tool_input: { command: 'git status --short' } };
}

/** Chạy hook đã đăng ký như runtime thực tế: chỉ truyền command string, từ repository root. */
function runAsCopilot(command: string, payload: object) {
  return spawnSync(command, {
    shell: true,
    cwd: root,
    input: JSON.stringify(payload),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: otherFolder },
  });
}

describe('hook registrations in .claude/settings.json', () => {
  it.each(registered)('$event $matcher hook keeps its script inside the command string', ({ hook }) => {
    expect(hook.args).toBeUndefined();
    const script = scriptOf(hook.command);
    expect(script, hook.command).not.toBe('');
    expect(existsSync(join(root, script))).toBe(true);
  });

  it.each(registered)('$event $matcher hook allows a harmless call when Copilot runs it', ({ event, hook }) => {
    const result = runAsCopilot(hook.command, harmlessPayload(event));
    expect({ status: result.status, stderr: result.stderr }).toEqual({ status: 0, stderr: '' });
  });

  it('the PR guard still blocks a PR body passed inline', () => {
    const guard = registered.find(({ hook }) => hook.command.includes('check-pr-command.mjs'))?.hook.command ?? '';
    expect(guard).not.toBe('');
    const result = runAsCopilot(guard, {
      hook_event_name: 'PreToolUse',
      cwd: root,
      tool_name: 'Bash',
      tool_input: { command: 'gh pr create --title t --body x' },
    });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('--body-file');
  });
});

describe('RunHook.cjs', () => {
  const runLauncher = (script: string, fixtureRoot: string) =>
    spawnSync(process.execPath, ['-e', `process.exitCode = require(${JSON.stringify(launcher)}).runHook(${JSON.stringify(script)}, { root: ${JSON.stringify(fixtureRoot)} })`], {
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: otherFolder },
    });

  it("passes on the script's exit code and points CLAUDE_PROJECT_DIR at the script's repository", () => {
    const fixtureRoot = mkdtempSync(join(tmpdir(), 'run-hook-'));
    try {
      writeFileSync(join(fixtureRoot, 'hook.mjs'), 'process.stdout.write(process.env.CLAUDE_PROJECT_DIR); process.exit(3);');
      expect(runLauncher('hook.mjs', fixtureRoot)).toMatchObject({ status: 3, stdout: fixtureRoot });
    } finally {
      rmSync(fixtureRoot, { recursive: true, force: true });
    }
  });

  it('exits 1 with a message when the script is missing', () => {
    const result = runLauncher('missing.mjs', otherFolder);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Hook script not found');
  });
});
