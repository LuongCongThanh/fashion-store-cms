<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import DataTable from '@shared/components/table/DataTable.vue'
import { useFormat } from '@shared/formatting/format'

import type { AdminOrderSummary } from '@modules/orders/lib/api/orders.api'

/** Đơn đã gắn với Khách hàng. Mã đơn là chữ: màn chi tiết đơn còn chờ API thật (spec Q8). */
defineProps<{ data: AdminOrderSummary[]; loading: boolean; error?: unknown }>()
const emit = defineEmits<{ retry: [] }>()
// Badge trạng thái đơn thuộc `orders`: view truyền vào qua slot `status` (module-boundaries.md).
const slots = defineSlots<{ status(props: { order: AdminOrderSummary }): unknown }>()
const { t } = useT()
const format = useFormat()
const columns = computed<TableColumn<AdminOrderSummary>[]>(() => [
  {
    // Ngày đặt nằm dưới mã đơn: bảng trong cột chính hẹp vẫn hiện đủ trạng thái và tổng tiền không cần cuộn ngang.
    accessorKey: 'orderNumber',
    header: t('customers.orderNumber'),
    cell: ({ row }) =>
      h('div', { class: 'flex flex-col' }, [
        h('span', { class: 'font-mono' }, row.original.orderNumber),
        h('span', { class: 'text-xs text-muted tabular-nums' }, format.dateTime(row.original.placedAt)),
      ]),
  },
  {
    accessorKey: 'status',
    header: t('common.status'),
    cell: ({ row }) => slots.status({ order: row.original }),
  },
  {
    accessorKey: 'total',
    header: () => h('span', { class: 'block text-right' }, t('customers.orderTotal')),
    cell: ({ row }) => h('span', { class: 'block text-right tabular-nums' }, format.money(row.original.total)),
  },
])
</script>

<template>
  <DataTable :data="data" :columns="columns" :loading="loading" :error="error" @retry="emit('retry')" />
</template>
