<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import InternalAccountTable from '@modules/accounts/lib/components/InternalAccountTable.vue'
import { useInternalAccountsQuery } from '@modules/accounts/lib/queries/useInternalAccountsQuery'
import { internalAccountListSchema } from '@modules/accounts/lib/schemas/internalAccount.schema'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { can } = useAuth()
const { params, setFilter, setPage } = useListState(internalAccountListSchema)
const query = useInternalAccountsQuery(params)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('internalAccounts.title')">
      <template #actions>
        <UButton v-if="can('ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE')" to="/internal-accounts/new">{{
          t('common.create')
        }}</UButton>
      </template>
    </PageHeader>
    <InternalAccountTable
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      @retry="query.refetch()"
    />
    <DataTablePagination
      v-if="!query.isPending.value && !query.isError.value && query.data.value?.meta"
      :meta="query.data.value?.meta"
      @page="setPage"
      @pageSize="setFilter('pageSize', $event)"
    />
  </div>
</template>
