<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import OrderStatusBadge from '@modules/orders/lib/components/common/OrderStatusBadge.vue'
import PaymentStatusBadge from '@modules/orders/lib/components/common/PaymentStatusBadge.vue'
import { FILL_SM, HIDDEN_SM, STATUS_SM } from '@shared/components/table/columnMeta'
import DataTable from '@shared/components/table/DataTable.vue'
import { sortHeader } from '@shared/components/table/sortHeader'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { Order } from '@modules/orders/lib/types/order.types'
defineProps<{ data: Order[]; loading: boolean; error?: unknown; sort: string }>()
const emit = defineEmits<{ sort: [value: string]; retry: [] }>()
const { t } = useT()
const format = useFormat()
const columns = computed<TableColumn<Order>[]>(() => [
  {
    accessorKey: 'number',
    meta: FILL_SM,
    header: t('nav.orders'),
    cell: ({ row }) =>
      h('span', { class: 'block [&>a]:truncate' }, [
        h(TableLink, { to: `/orders/${encodeURIComponent(row.original.id)}`, label: row.original.number }),
      ]),
  },
  // Đứng ngay sau mã: để sau các cột rộng thì bị đẩy khỏi khung ở 640px.
  {
    accessorKey: 'status',
    meta: STATUS_SM,
    header: t('common.status'),
    cell: ({ row }) => h(OrderStatusBadge, { status: row.original.status }),
  },
  {
    id: 'customer',
    header: t('dashboard.customers'),
    cell: ({ row }) =>
      h('span', { class: 'block max-w-56 truncate', title: row.original.customer.name }, row.original.customer.name),
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'total',
    header: ({ column }) => sortHeader(column, t('orders.total'), { align: 'right' }),
    cell: ({ row }) => h('span', { class: 'block text-right tabular-nums' }, format.money(row.original.total)),
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'paymentStatus',
    header: t('orders.payment'),
    cell: ({ row }) => h(PaymentStatusBadge, { status: row.original.paymentStatus }),
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => sortHeader(column, t('common.createdAt')),
    cell: ({ row }) => h('span', { class: 'tabular-nums' }, format.dateTime(row.original.createdAt)),
    meta: HIDDEN_SM,
  },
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
