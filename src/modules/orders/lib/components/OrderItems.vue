<script setup lang="ts">
import { useT } from '@i18n/i18n'
import EmptyState from '@shared/components/feedback/EmptyState.vue'
import { useFormat } from '@shared/formatting/format'

import type { Order } from '@modules/orders/lib/types/order.types'
defineProps<{ items: Order['items'] }>()
const { t } = useT()
const format = useFormat()
</script>

<template>
  <EmptyState v-if="!items.length" :title="t('orders.noItems')" icon="i-lucide-package-open" />
  <!-- Bảng nghiệp vụ compact (DESIGN.md): thead bg-elevated, ô px-3 py-1.5; bảng cuộn ngang trong khung, trang không cuộn. -->
  <div v-else class="overflow-x-auto rounded-lg border border-default">
    <table class="w-full text-sm">
      <thead class="bg-elevated text-xs text-muted">
        <tr>
          <th scope="col" class="px-3 py-1.5 text-left font-medium">{{ t('common.name') }}</th>
          <th scope="col" class="hidden px-3 py-1.5 text-left font-medium sm:table-cell">{{ t('products.sku') }}</th>
          <th scope="col" class="px-3 py-1.5 text-right font-medium">{{ t('orders.quantity') }}</th>
          <th scope="col" class="px-3 py-1.5 text-right font-medium">{{ t('products.price') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        <tr v-for="item in items" :key="item.id">
          <td class="px-3 py-1.5">
            {{ item.name }}
            <!-- Dưới sm cột SKU ẩn (DESIGN: ưu tiên cột ở sm); SKU hiện dưới tên như cột Sản phẩm. -->
            <span class="block font-mono text-xs break-all text-muted sm:hidden">{{ item.sku }}</span>
          </td>
          <td class="hidden px-3 py-1.5 font-mono break-all sm:table-cell">{{ item.sku }}</td>
          <td class="px-3 py-1.5 text-right tabular-nums">{{ format.number(item.quantity) }}</td>
          <td class="px-3 py-1.5 text-right whitespace-nowrap tabular-nums">{{ format.money(item.price) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
