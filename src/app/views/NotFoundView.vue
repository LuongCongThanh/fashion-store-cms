<script setup lang="ts">
import { useT } from '@i18n/i18n'
import EmptyState from '@shared/components/feedback/EmptyState.vue'

const { t } = useT()
</script>

<template>
  <EmptyState icon="i-lucide-search-x" :title="t('errors.NOT_FOUND')" />
</template>
