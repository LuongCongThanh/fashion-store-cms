<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { VoucherStatus } from '@integrations/backend/endpoints/vouchers.api'
defineProps<{ status: VoucherStatus }>()
const { t } = useT()
const colors = {
  ACTIVE: 'success',
  UPCOMING: 'info',
  ENDED: 'neutral',
  EXHAUSTED: 'warning',
  DISABLED: 'neutral',
} as const
</script>

<template>
  <StatusBadge :color="colors[status]" :label="t(`vouchers.status.${status}`)" />
</template>
