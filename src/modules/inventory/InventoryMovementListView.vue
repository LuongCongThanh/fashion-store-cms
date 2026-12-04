<script setup lang="ts">
import { useT } from '@i18n/i18n'
import { useInventoryMovementsQuery } from '@modules/inventory/lib/api/inventory.pending-api'
import InventoryMovementFilters from '@modules/inventory/lib/components/InventoryMovementFilters.vue'
import InventoryMovementTable from '@modules/inventory/lib/components/InventoryMovementTable.vue'
import { movementListSchema } from '@modules/inventory/lib/schemas/inventory.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { params, setFilter, setPage, setSort } = useListState(movementListSchema)
const query = useInventoryMovementsQuery(params)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('inventory.movements')" />
    <InventoryMovementFilters :params="params" @filter="setFilter" />
    <InventoryMovementTable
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
