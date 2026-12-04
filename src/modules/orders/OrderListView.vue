<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useOrdersQuery } from '@modules/orders/lib/api/orders.pending-api'
import OrderFilters from '@modules/orders/lib/components/OrderFilters.vue'
import OrderTable from '@modules/orders/lib/components/OrderTable.vue'
import { orderListSchema } from '@modules/orders/lib/schemas/orderList.schema'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { params, setFilter, setPage, setSort, reset } = useListState(orderListSchema)
const query = useOrdersQuery(params)
const filters = computed(() =>
  Object.entries(params.value)
    .filter(([key, value]) => !['page', 'pageSize', 'sort'].includes(key) && value !== '')
    .map(([key, value]) => ({
      key,
      label:
        key === 'status'
          ? t('common.status')
          : key === 'search'
            ? t('common.search')
            : key === 'from' || key === 'to'
              ? t(`common.${key}`)
              : t(`orders.${key as 'paymentStatus' | 'customerId' | 'minAmount' | 'maxAmount'}Label`),
      value: String(value),
    })),
)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('nav.orders')" />
    <OrderFilters :params="params" @filter="setFilter" />
    <ActiveFilterTags :filters="filters" @remove="setFilter($event, undefined)" @clear="reset" />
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
