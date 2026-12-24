<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import InternalAccountInvitationBadge from '@modules/accounts/lib/components/InternalAccountInvitationBadge.vue'
import InternalAccountStatusBadge from '@modules/accounts/lib/components/InternalAccountStatusBadge.vue'
import { FILL_SM, HIDDEN_SM, STATUS_SM } from '@shared/components/table/columnMeta'
import DataTable from '@shared/components/table/DataTable.vue'
import TableLink from '@shared/components/table/TableLink.vue'

import type { InternalAccount } from '@modules/accounts/lib/api/accounts.api'

defineProps<{ data: InternalAccount[]; loading: boolean; error?: unknown }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useT()
const columns = computed<TableColumn<InternalAccount>[]>(() => [
  {
    accessorKey: 'name',
    meta: FILL_SM,
    header: t('common.name'),
    cell: ({ row }) =>
      // Người được mời chưa nhập họ tên thì hiện email (US-1001 AC3); khung hẹp hơn mặc định của TableLink
      // để 5 cột vừa khung 1280px khi tên là một email dài; `truncate` để chuỗi liền cũng hiện dấu "…".
      h('span', { class: 'block sm:max-w-64 [&>a]:truncate' }, [
        h(TableLink, {
          to: `/internal-accounts/${encodeURIComponent(row.original.id)}/edit`,
          label: row.original.name ?? row.original.email,
        }),
      ]),
  },
  // Đứng ngay sau tên: để sau các cột rộng thì bị đẩy khỏi khung ở 640px.
  {
    accessorKey: 'status',
    meta: STATUS_SM,
    header: t('common.status'),
    cell: ({ row }) => h(InternalAccountStatusBadge, { status: row.original.status }),
  },
  {
    accessorKey: 'email',
    header: t('auth.login.email'),
    // Email dài cắt còn 1 dòng (DESIGN.md mục Bảng), `title` giữ đủ: cột Trạng thái và Lời mời vẫn nằm trong khung ở 1280px.
    cell: ({ row }) => h('span', { class: 'block max-w-48 truncate', title: row.original.email }, row.original.email),
    meta: HIDDEN_SM,
  },
  {
    id: 'role',
    header: t('internalAccounts.role'),
    cell: () => t('internalAccounts.roleStaff'),
    meta: HIDDEN_SM,
  },
  {
    accessorKey: 'invitationStatus',
    header: t('internalAccounts.invitation'),
    cell: ({ row }) => h(InternalAccountInvitationBadge, { status: row.original.invitationStatus }),
    meta: HIDDEN_SM,
  },
])
</script>

<template>
  <DataTable :data="data" :columns="columns" :loading="loading" :error="error" @retry="emit('retry')" />
</template>
