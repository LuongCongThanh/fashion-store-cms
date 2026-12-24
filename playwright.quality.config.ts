import { defineConfig, devices } from '@playwright/test'

const PORT = 4175
/** Bản build riêng của bộ này, có manifest để đo ngân sách JS; nằm trong node_modules nên không cần ignore. */
export const BUILD_DIR = 'node_modules/.cache/ui-quality'

/** Cổng chất lượng giao diện (axe, ngân sách JS, ảnh chuẩn): chỉ báo cáo, không thuộc `npm run test:e2e`. */
export default defineConfig({
  testDir: 'e2e/quality',
  // Ảnh chuẩn tạo trong image Playwright (Linux). Hệ khác render chữ khác nên không chạy test ảnh.
  testIgnore: process.platform === 'linux' ? [] : '**/Visual.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Không chạy lại: đỏ rồi xanh là một lần đỏ sai, phải thấy được (docs/canonical/testing/strategy.md).
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }], ['./e2e/quality/SummaryReporter.ts']],
  snapshotPathTemplate: 'test/visual-snapshots/{arg}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide' } },
  use: {
    baseURL: `http://localhost:${PORT}`,
    contextOptions: { reducedMotion: 'reduce' },
    locale: 'vi-VN',
    serviceWorkers: 'block',
    timezoneId: 'Asia/Ho_Chi_Minh',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite build --manifest --outDir ${BUILD_DIR} --emptyOutDir && npx vite preview --outDir ${BUILD_DIR} --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
