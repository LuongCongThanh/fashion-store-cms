<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import { FILL_SM, HIDDEN_SM, PINNED_RIGHT, STATUS_SM } from '@shared/components/table/columnMeta'
import DataTable from '@shared/components/table/DataTable.vue'
import { sortHeader } from '@shared/components/table/sortHeader'
import { useFormat } from '@shared/formatting/format'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'

import StockStatusBadge from './StockStatusBadge.vue'
const props = defineProps<{
  data: InventoryItem[]
  loading: boolean
  error?: unknown
  sort: string
  canWrite: boolean
}>()
const emit = defineEmits<{ sort: [value: string]; retry: []; adjust: [item: InventoryItem] }>()
const { t } = useT()
const format = useFormat()
const columns = computed<TableColumn<InventoryItem>[]>(() => [
  {
    accessorKey: 'sku',
    meta: FILL_SM,
    header: ({ column }) => sortHeader(column, 'SKU'),
    cell: ({ row }) =>
      h('div', [
        h(
          'span',
          { class: 'block truncate font-mono sm:max-w-40 xl:max-w-80', title: row.original.sku },
          row.original.sku,
        ),
        // Ba cột số lượng ẩn dưới `sm`, nên dòng phụ này là chỗ duy nhất còn thấy tồn.
        h(
          'span',
          { class: 'block text-xs whitespace-normal text-muted tabular-nums sm:hidden' },
          `${t('inventory.available')}: ${format.number(row.original.available)}`,
        ),
      ]),
  },
  // Đứng ngay sau SKU: để sau các cột rộng thì bị đẩy khỏi khung ở 640px.
  {
    accessorKey: 'status',
    meta: STATUS_SM,
    header: t('common.status'),
    cell: ({ row }) => h(StockStatusBadge, { status: row.original.status }),
  },
  ...(['current', 'reserved', 'available'] as const).map((key) => ({
    accessorKey: key,
    header: () => h('span', { class: 'block text-right' }, t(`inventory.${key}`)),
    cell: ({ row }: { row: { original: InventoryItem } }) =>
      h('span', { class: 'block text-right tabular-nums' }, format.number(row.original[key])),
    meta: HIDDEN_SM,
  })),
  ...(props.canWrite
    ? [
        {
          id: 'actions',
          meta: PINNED_RIGHT,
          header: () => h('span', { class: 'max-sm:sr-only' }, t('common.actions')),
          cell: ({ row }: { row: { original: InventoryItem } }) =>
            h(
              UButton,
              {
                'data-action': 'adjust',
                'aria-label': t('inventory.adjust') + ' · ' + row.original.sku,
                variant: 'soft',
                size: 'xs',
                onClick: () => {
                  emit('adjust', row.original)
                },
              },
              () => t('inventory.adjust'),
            ),
        },
      ]
    : []),
])
</script>

<template>
  <DataTable
    :data="data"
    :columns="columns"
    :loading="loading"
    :error="error"
    :sort="sort"
    @sort="emit('sort', $event)"
    @retry="emit('retry')"
  />
</template>
