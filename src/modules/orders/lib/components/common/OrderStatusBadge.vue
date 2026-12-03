<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { OrderStatus } from '@modules/orders/lib/types/order.types'
defineProps<{ status: OrderStatus }>()
const { t } = useT()
const colors = {
  PENDING_PAYMENT: 'warning',
  PLACED: 'warning',
  CONFIRMED: 'info',
  PACKING: 'primary',
  SHIPPING: 'info',
  DELIVERED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'error',
  RETURNED_TO_SENDER: 'neutral',
} as const
</script>

<template>
  <StatusBadge :label="t(`orders.status.${status}`)" :color="colors[status]" />
</template>
