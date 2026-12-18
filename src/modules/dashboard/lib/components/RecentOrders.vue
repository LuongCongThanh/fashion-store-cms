<script setup lang="ts">
import { useT } from '@i18n/i18n'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { Order } from '@modules/orders/lib/types/order.types'

/**
 * Bảng nghiệp vụ compact của đơn gần đây: mã mono (`TableLink`) dẫn tới chi tiết, khách cắt ngắn có `title`, tổng căn
 * phải `tabular-nums`. Badge trạng thái do view truyền qua slot `status` (map màu ở `OrderStatusBadge` của orders).
 */
defineProps<{ orders: Order[] }>()
defineSlots<{ status(props: { order: Order }): unknown }>()
const { t } = useT()
const formatter = useFormat()
</script>

<template>
  <div class="-mx-5 overflow-x-auto">
    <table class="w-full text-sm">
      <thead class="bg-elevated text-left text-xs text-muted">
        <tr>
          <th scope="col" class="px-5 py-2 font-medium">{{ t('dashboard.order.number') }}</th>
          <th scope="col" class="px-5 py-2 font-medium">{{ t('dashboard.order.customer') }}</th>
          <th scope="col" class="px-5 py-2 font-medium">{{ t('dashboard.order.status') }}</th>
          <th scope="col" class="px-5 py-2 text-right font-medium">{{ t('dashboard.order.total') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        <tr v-for="order in orders" :key="order.id">
          <td class="px-5 py-2 whitespace-nowrap">
            <TableLink :to="`/orders/${encodeURIComponent(order.id)}`" :label="order.number" class="font-mono" />
          </td>
          <td class="max-w-40 truncate px-5 py-2" :title="order.customer.name">{{ order.customer.name }}</td>
          <td class="px-5 py-2 whitespace-nowrap">
            <slot name="status" :order="order" />
          </td>
          <td class="px-5 py-2 text-right whitespace-nowrap tabular-nums">{{ formatter.money(order.total) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
