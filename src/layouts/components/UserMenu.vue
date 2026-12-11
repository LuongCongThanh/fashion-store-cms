<script setup lang="ts">
import UAvatar from '@nuxt/ui/components/Avatar.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import { useMediaQuery } from '@vueuse/core'
import { computed } from 'vue'

import { useLocale, useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useTheme } from '@shared/composables/useTheme'

import type { AppLocale } from '@i18n/i18n'
import type { ThemeMode } from '@shared/composables/useTheme'

const { t } = useT()
const { mode } = useTheme()
const { locale, setLocale } = useLocale()
const { user, logout, logoutAll } = useAuth()
const confirm = useConfirm()
/** Người được mời chưa nhập họ tên thì hiện email (US-1201 AC3). */
const displayName = computed(() => user.value?.name ?? user.value?.email ?? '')

/** Đăng xuất mọi thiết bị, kể cả thiết bị này (US-1205); hỏi lại vì ảnh hưởng mọi phiên. */
async function confirmLogoutAll() {
  const ok = await confirm({
    title: t('auth.logoutAll.title'),
    description: t('auth.logoutAll.description'),
    confirmLabel: t('auth.logoutAll.action'),
    color: 'error',
  })
  if (ok) await logoutAll()
}

const THEMES: { icon: string; value: ThemeMode }[] = [
  { value: 'light', icon: 'i-lucide-sun' },
  { value: 'dark', icon: 'i-lucide-moon' },
  { value: 'auto', icon: 'i-lucide-monitor' },
]
const LANGUAGES: AppLocale[] = ['vi', 'en']

// Từ lg trở lên header đã có LanguageSwitcher + ThemeSwitcher → menu chỉ giữ phần tài khoản, tránh trùng chức năng.
const isDesktop = useMediaQuery('(min-width: 1024px)')

const themeGroup = computed(() =>
  THEMES.map((theme) => ({
    label: t(`common.theme.${theme.value}`),
    icon: theme.icon,
    type: 'checkbox' as const,
    checked: mode.value === theme.value,
    onSelect: (): void => {
      mode.value = theme.value
    },
  })),
)
const languageGroup = computed(() =>
  LANGUAGES.map((lang) => ({
    label: t(`common.language.${lang}`),
    icon: 'i-lucide-languages',
    type: 'checkbox' as const,
    checked: locale.value === lang,
    onSelect: (): void => {
      setLocale(lang)
    },
  })),
)

const items = computed(() => [
  [
    {
      label: displayName.value,
      description: user.value?.email,
      avatar: { alt: displayName.value, icon: 'i-lucide-user-round' },
      type: 'label' as const,
    },
    { label: t('auth.profile.title'), icon: 'i-lucide-user-pen', to: { name: 'profile' } },
  ],
  ...(isDesktop.value ? [] : [themeGroup.value, languageGroup.value]),
  [
    {
      label: t('common.logout'),
      icon: 'i-lucide-log-out',
      color: 'error' as const,
      onSelect: (): void => void logout(),
    },
    {
      label: t('auth.logoutAll.action'),
      icon: 'i-lucide-monitor-x',
      color: 'error' as const,
      onSelect: (): void => void confirmLogoutAll(),
    },
  ],
])
</script>

<template>
  <UDropdownMenu :items="items" :content="{ align: 'end' }" :ui="{ content: 'min-w-52' }">
    <UButton
      color="neutral"
      variant="ghost"
      trailingIcon="i-lucide-chevron-down"
      :aria-label="t('common.userMenu')"
      :ui="{ base: 'cursor-pointer gap-2 ps-1', trailingIcon: 'hidden size-4 text-dimmed lg:inline-block' }"
    >
      <UAvatar :alt="displayName" icon="i-lucide-user-round" size="sm" />
      <span class="hidden max-w-32 truncate text-sm font-medium lg:inline">{{ displayName }}</span>
    </UButton>
  </UDropdownMenu>
</template>
