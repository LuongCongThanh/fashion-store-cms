<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
defineProps<{ canWrite: boolean }>()
const { t } = useT()
</script>

<template>
  <UButton
    v-if="canWrite"
    size="lg"
    class="h-10 shrink-0 whitespace-nowrap max-sm:text-xs"
    icon="i-lucide-plus"
    to="/categories/new"
    >{{ t('catalog.addCategory') }}</UButton
  >
</template>
