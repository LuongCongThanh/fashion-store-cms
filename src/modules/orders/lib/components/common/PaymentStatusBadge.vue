<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { PaymentStatus } from '@modules/orders/lib/types/order.types'
defineProps<{ status: PaymentStatus }>()
const { t } = useT()
const colors = { paid: 'success', unpaid: 'warning', refunded: 'neutral' } as const
</script>

<template>
  <StatusBadge :label="t(`orders.paymentStatus.${status}`)" :color="colors[status]" />
</template>
