<script setup lang="ts">
import UBadge from '@nuxt/ui/components/Badge.vue'

import { useT } from '@i18n/i18n'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'

/** Danh sách sắp hết hàng: tồn khả dụng 0 hiện nhãn "Hết" (badge error), không hiện số 0 (break-ui #6). */
defineProps<{ items: InventoryItem[] }>()
const { t } = useT()
const formatter = useFormat()
</script>

<template>
  <ul class="divide-y divide-default text-sm">
    <li v-for="item in items" :key="item.id" class="flex items-center justify-between gap-3 py-2">
      <TableLink :to="`/inventory?search=${encodeURIComponent(item.sku)}`" :label="item.name" class="min-w-0" />
      <UBadge
        data-stock
        :color="item.available <= 0 ? 'error' : 'warning'"
        variant="subtle"
        class="shrink-0 tabular-nums"
      >
        {{
          item.available <= 0
            ? t('dashboard.outOfStock')
            : t('dashboard.stockLeft', { n: formatter.number(item.available) })
        }}
      </UBadge>
    </li>
  </ul>
</template>
