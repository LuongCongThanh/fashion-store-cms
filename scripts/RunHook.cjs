'use strict';
// RunHook.cjs — chạy script hook của repository cho agent đọc .claude/settings.json.
//
// Cấu hình hook gọi launcher qua một lệnh `node -e`, không dùng `command` + `args`.
// Copilot bỏ qua `args`: nó chạy `node` trống, parse hook payload trên stdin như JavaScript,
// thoát mã 1 ("hook errored") và chặn lời gọi tool.
//
// Cấu hình tìm repository root bằng `git rev-parse --show-toplevel`, không dùng
// CLAUDE_PROJECT_DIR: trong workspace VS Code nhiều root, Copilot chạy hook của từng folder với
// cwd của folder đó nhưng đặt CLAUDE_PROJECT_DIR chung về một folder. Module này đặt lại biến đó
// về đúng root cho script được chạy.
//
// Mã thoát là mã của script, hoặc 1 nếu không thể khởi chạy. Copilot coi mã 1 là lỗi và chặn
// pre-tool call; Claude Code chỉ báo lỗi mà không chặn, nên Stop hook không bị kẹt.

const { spawnSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const { join, resolve } = require('node:path');

const ROOT = resolve(__dirname, '..');

/** Chạy `script` (tương đối với `root`) và kế thừa stdin của hook; trả về mã thoát. */
function runHook(script, { root = ROOT, env = process.env } = {}) {
  const file = join(root, script);
  if (!existsSync(file)) {
    process.stderr.write(`Hook script not found: ${file}\n`);
    return 1;
  }

  let args = [file];
  if (file.endsWith('.ts')) {
    try {
      args = [require.resolve('tsx/cli', { paths: [root] }), file];
    } catch {
      process.stderr.write(`Cannot run ${script}: tsx is not installed. Install dependencies first.\n`);
      return 1;
    }
  }

  const result = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...env, CLAUDE_PROJECT_DIR: root } });
  if (result.error) {
    process.stderr.write(`Cannot run ${script}: ${result.error.message}\n`);
    return 1;
  }
  return result.status ?? 1;
}

module.exports = (script) => {
  process.exitCode = runHook(script);
};
module.exports.runHook = runHook;
