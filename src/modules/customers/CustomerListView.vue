<script setup lang="ts">
import { useT } from '@i18n/i18n'
import { useCustomersQuery } from '@modules/customers/lib/api/customers.pending-api'
import CustomerFilters from '@modules/customers/lib/components/CustomerFilters.vue'
import CustomerTable from '@modules/customers/lib/components/CustomerTable.vue'
import { customerListSchema } from '@modules/customers/lib/schemas/customerList.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { params, setFilter, setPage, setSort } = useListState(customerListSchema)
const query = useCustomersQuery(params)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('dashboard.customers')" />
    <CustomerFilters :search="params.search" :status="params.status" @filter="setFilter" />
    <CustomerTable
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :sort="params.sort"
      @sort="setSort"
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
