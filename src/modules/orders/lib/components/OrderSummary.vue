<script setup lang="ts">
import { useT } from '@i18n/i18n'
import { useFormat } from '@shared/formatting/format'

import type { Order } from '@modules/orders/lib/types/order.types'
defineProps<{ order: Order }>()
const { t } = useT()
const format = useFormat()
</script>

<template>
  <dl>
    <template v-for="key in ['subtotal', 'discount', 'shippingCost', 'total'] as const" :key="key">
      <dt>{{ t(`orders.${key}`) }}</dt>
      <dd class="tabular-nums">{{ format.money(order[key]) }}</dd>
    </template>
  </dl>
</template>
