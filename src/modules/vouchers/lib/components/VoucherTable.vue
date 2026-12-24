<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import VoucherStatusBadge from '@modules/vouchers/lib/components/common/VoucherStatusBadge.vue'
import { FILL_SM, HIDDEN_SM, STATUS_SM } from '@shared/components/table/columnMeta'
import DataTable from '@shared/components/table/DataTable.vue'
import TableLink from '@shared/components/table/TableLink.vue'
import { useFormat } from '@shared/formatting/format'

import type { Voucher } from '@modules/vouchers/lib/api/vouchers.api'
defineProps<{ data: Voucher[]; loading: boolean; error?: unknown }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useT()
const format = useFormat()
const columns = computed<TableColumn<Voucher>[]>(() => [
  {
    accessorKey: 'code',
    meta: FILL_SM,
    header: t('vouchers.code'),
    cell: ({ row }) =>
      // Khung hẹp hơn mặc định của TableLink để bảng gọn; `truncate` để mã liền cũng hiện dấu "…".
      h('span', { class: 'block sm:max-w-64 [&>a]:truncate' }, [
        h(TableLink, { to: `/vouchers/${encodeURIComponent(row.original.id)}/edit`, label: row.original.code }),
      ]),
  },
  // Đứng ngay sau mã: cột Thời gian rất rộng, để Trạng thái ở cuối thì bị đẩy khỏi khung ở 1280px.
  {
    accessorKey: 'status',
    meta: STATUS_SM,
    header: t('common.status'),
    cell: ({ row }) => h(VoucherStatusBadge, { status: row.original.status }),
  },
  {
    accessorKey: 'value',
    header: t('vouchers.discount'),
    cell: ({ row }) =>
      row.original.type === 'PERCENT' ? `${String(row.original.value)}%` : format.money(row.original.value),
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'usedCount',
    header: t('vouchers.usage'),
    cell: ({ row }) =>
      row.original.totalLimit === null
        ? format.number(row.original.usedCount)
        : `${format.number(row.original.usedCount)} / ${format.number(row.original.totalLimit)}`,
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'endsAt',
    header: t('vouchers.period'),
    cell: ({ row }) => `${format.dateTime(row.original.startsAt)} – ${format.dateTime(row.original.endsAt)}`,
    meta: HIDDEN_SM,
  },
])
</script>

<template>
  <DataTable :data="data" :columns="columns" :loading="loading" :error="error" @retry="emit('retry')" />
</template>
