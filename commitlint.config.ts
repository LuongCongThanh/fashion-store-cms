import { RuleConfigSeverity } from '@commitlint/types'

import type { UserConfig } from '@commitlint/types'

import { findAiReference, isDependabotCommit } from './scripts/GitPolicy.ts'

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  // Commit Dependabot mang release notes của bên thứ ba (dòng dài, có thể nhắc tên công cụ AI).
  ignores: [isDependabotCommit],
  rules: {
    'no-ai-attribution': [RuleConfigSeverity.Error, 'always'],
    'header-max-length': [RuleConfigSeverity.Error, 'always', 72],
    'scope-enum': [
      RuleConfigSeverity.Error,
      'always',
      [
        'auth',
        'store',
        'products',
        'orders',
        'router',
        'api',
        'ui',
        'i18n',
        'pwa',
        'test',
        'deps',
        'config',
        'ci',
        'docs',
      ],
    ],
  },
  plugins: [
    {
      rules: {
        'no-ai-attribution': ({ raw }) => {
          const found = findAiReference(raw ?? '')
          return [
            found === undefined,
            `Commit message không được nhắc tên AI tool/model hoặc ghi AI attribution (gặp "${found ?? ''}"). Xem CONTRIBUTING.md.`,
          ]
        },
      },
    },
  ],
}

export default config
