<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { InternalAccountStatus } from '@modules/accounts/lib/api/accounts.api'

const props = defineProps<{ status: InternalAccountStatus }>()
const { t } = useT()

const badge = computed(() => {
  if (props.status === 'ACTIVE') return { label: t('common.active'), color: 'success' as const }
  if (props.status === 'PENDING') return { label: t('internalAccounts.statusPending'), color: 'warning' as const }
  return { label: t('internalAccounts.statusDisabled'), color: 'neutral' as const }
})
</script>

<template>
  <StatusBadge :label="badge.label" :color="badge.color" />
</template>
