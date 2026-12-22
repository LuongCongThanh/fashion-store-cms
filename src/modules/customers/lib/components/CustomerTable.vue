<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import CustomerStatusBadge from '@modules/customers/lib/components/CustomerStatusBadge.vue'
import DataTable from '@shared/components/table/DataTable.vue'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { Customer } from '@modules/customers/lib/api/customers.api'

defineProps<{ data: Customer[]; loading: boolean; error?: unknown }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useT()
const format = useFormat()
const HIDDEN_SM = { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell' } }
const columns = computed<TableColumn<Customer>[]>(() => [
  {
    accessorKey: 'name',
    header: t('common.name'),
    // Khách hàng chưa nhập họ tên thì link hiện email.
    cell: ({ row }) =>
      h(TableLink, {
        to: `/customers/${encodeURIComponent(row.original.id)}`,
        label: row.original.name ?? row.original.email,
      }),
  },
  { accessorKey: 'email', header: t('auth.login.email'), meta: HIDDEN_SM },
  { accessorKey: 'phone', header: t('customers.phone'), cell: ({ row }) => row.original.phone ?? '—', meta: HIDDEN_SM },
  {
    accessorKey: 'status',
    header: t('common.status'),
    cell: ({ row }) => h(CustomerStatusBadge, { status: row.original.status }),
  },
  {
    accessorKey: 'createdAt',
    header: t('common.createdAt'),
    cell: ({ row }) => h('span', { class: 'tabular-nums' }, format.dateTime(row.original.createdAt)),
    meta: HIDDEN_SM,
  },
])
</script>

<template>
  <DataTable :data="data" :columns="columns" :loading="loading" :error="error" @retry="emit('retry')" />
</template>
