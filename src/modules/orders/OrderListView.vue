<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useOrdersQuery } from '@modules/orders/lib/api/orders.pending-api'
import OrderFilters from '@modules/orders/lib/components/OrderFilters.vue'
import OrderTable from '@modules/orders/lib/components/OrderTable.vue'
import { orderListSchema } from '@modules/orders/lib/schemas/orderList.schema'
import { ORDER_STATUSES } from '@modules/orders/lib/types/order.types'
import SavedFilterTabs from '@shared/components/list/SavedFilterTabs.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { params, setFilter, filterLocation, setPage, setSort, reset } = useListState(orderListSchema)
const query = useOrdersQuery(params)
const statusTabs = computed(() =>
  [undefined, ...ORDER_STATUSES].map((status) => ({
    key: status ?? 'all',
    label: status ? t(`orders.status.${status}`) : t('common.all'),
    to: filterLocation('status', status),
    current: params.value.status === status,
  })),
)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('nav.orders')" />
    <SavedFilterTabs :label="t('common.statusTabs')" :items="statusTabs" />
    <OrderFilters :params="params" @filter="setFilter" @clear="reset" />
    <OrderTable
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
