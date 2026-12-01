<script setup lang="ts">
import USelect from '@nuxt/ui/components/Select.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useTheme } from '@shared/composables/useTheme'

import type { ThemeMode } from '@shared/composables/useTheme'
const { mode } = useTheme()
const { t } = useT()

const ICONS: Record<ThemeMode, string> = { light: 'i-lucide-sun', dark: 'i-lucide-moon', auto: 'i-lucide-monitor' }
const MODES: ThemeMode[] = ['light', 'dark', 'auto']
const items = computed(() => MODES.map((value) => ({ label: t(`common.theme.${value}`), value, icon: ICONS[value] })))
</script>

<template>
  <USelect
    v-model="mode"
    :items="items"
    :aria-label="t('common.themeLabel')"
    size="sm"
    color="neutral"
    variant="ghost"
    :icon="ICONS[mode]"
    :ui="{ base: 'cursor-pointer' }"
  />
</template>
