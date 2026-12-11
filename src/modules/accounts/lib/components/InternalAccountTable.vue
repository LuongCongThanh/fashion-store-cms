<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import InternalAccountStatusBadge from '@modules/accounts/lib/components/InternalAccountStatusBadge.vue'
import DataTable from '@shared/components/table/DataTable.vue'
import TableLink from '@shared/components/table/TableLink.vue'

import type { InternalAccount } from '@modules/accounts/lib/api/accounts.api'

defineProps<{ data: InternalAccount[]; loading: boolean; error?: unknown }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useT()
const columns = computed<TableColumn<InternalAccount>[]>(() => [
  {
    accessorKey: 'name',
    header: t('common.name'),
    cell: ({ row }) =>
      // Người được mời chưa nhập họ tên thì hiện email (US-1001 AC3).
      h(TableLink, {
        to: `/internal-accounts/${encodeURIComponent(row.original.id)}/edit`,
        label: row.original.name ?? row.original.email,
      }),
  },
  { accessorKey: 'email', header: t('auth.login.email') },
  { id: 'role', header: t('internalAccounts.role'), cell: () => t('internalAccounts.roleStaff') },
  {
    accessorKey: 'status',
    header: t('common.status'),
    cell: ({ row }) => h(InternalAccountStatusBadge, { status: row.original.status }),
  },
])
</script>

<template>
  <DataTable :data="data" :columns="columns" :loading="loading" :error="error" @retry="emit('retry')" />
</template>
