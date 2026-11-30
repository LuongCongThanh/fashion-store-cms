import { fileURLToPath } from 'node:url'

import { defineConfig, mergeConfig } from 'vitest/config'

import viteConfig from './vite.config.ts'

export default defineConfig((env) =>
  mergeConfig(
    viteConfig(env),
    defineConfig({
      resolve: {
        alias: { 'virtual:pwa-register/vue': fileURLToPath(new URL('./src/testing/pwaRegisterStub.ts', import.meta.url)) },
      },
      test: {
        environment: 'jsdom',
        globals: false,
        include: ['src/**/*.spec.ts', 'eslint.config.spec.ts', 'scripts/**/*.spec.ts'], // + test bảng ranh giới (D41)
        setupFiles: ['src/testing/setup.ts'],
        restoreMocks: true,
        env: { VITE_API_BASE_URL: 'http://localhost:8080/api' },
        coverage: {
          provider: 'v8',
          include: ['src/**/*.{ts,vue}'],
          exclude: ['src/**/*.spec.ts', 'src/integrations/backend/generated/api.generated.ts', 'src/main.ts'],
        },
      },
    }),
  ),
)
