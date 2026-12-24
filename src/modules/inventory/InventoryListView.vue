<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, ref } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useInventoryQuery, useStockAdjustMutation } from '@modules/inventory/lib/api/inventory.pending-api'
import InventoryFilters from '@modules/inventory/lib/components/InventoryFilters.vue'
import InventoryTable from '@modules/inventory/lib/components/InventoryTable.vue'
import StockAdjustDialog from '@modules/inventory/lib/components/StockAdjustDialog.vue'
import {
  INVENTORY_STATUSES,
  inventoryListSchema,
  stockAdjustSchema,
} from '@modules/inventory/lib/schemas/inventory.schema'
import SavedFilterTabs from '@shared/components/list/SavedFilterTabs.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'
const { t } = useT()
const { can } = useAuth()
const { params, setFilter, filterLocation, setPage, setSort, reset } = useListState(inventoryListSchema)
const query = useInventoryQuery(params)
const statusTabs = computed(() =>
  [undefined, ...INVENTORY_STATUSES].map((status) => ({
    key: status ?? 'all',
    label: status ? t(`inventory.status.${status}`) : t('common.all'),
    to: filterLocation('status', status),
    current: params.value.status === status,
  })),
)
const mutation = useStockAdjustMutation()
const selected = ref<InventoryItem>()
const errors = ref<Record<string, string>>({})
function adjust(input: { quantity: number; reason: string }) {
  if (!selected.value || !can('inventory:write') || mutation.isPending.value) return
  const parsed = stockAdjustSchema.safeParse(input)
  if (!parsed.success) {
    errors.value = Object.fromEntries(
      parsed.error.issues.map((issue) => [issue.path.join('.'), t('auth.validation.required')]),
    )
    return
  }
  errors.value = {}
  mutation.mutate(
    { id: selected.value.id, ...parsed.data },
    {
      onSuccess: () => {
        selected.value = undefined
      },
    },
  )
}
function openAdjust(item: InventoryItem) {
  selected.value = item
  errors.value = {}
}
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('inventory.title')">
      <template #actions>
        <UButton to="/inventory/movements" color="neutral" variant="outline">{{ t('inventory.movements') }}</UButton>
      </template>
    </PageHeader>
    <SavedFilterTabs :label="t('common.statusTabs')" :items="statusTabs" />
    <InventoryFilters :search="params.search" :status="params.status" @filter="setFilter" @clear="reset" />
    <InventoryTable
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :sort="params.sort"
      :canWrite="can('inventory:write')"
      @sort="setSort"
      @retry="query.refetch()"
      @adjust="openAdjust"
    />
    <DataTablePagination
      v-if="!query.isPending.value && !query.isError.value && query.data.value?.meta"
      :meta="query.data.value?.meta"
      @page="setPage"
      @pageSize="setFilter('pageSize', $event)"
    />
    <StockAdjustDialog
      v-if="selected"
      :key="selected.id"
      :open="true"
      :sku="selected.sku"
      :pending="mutation.isPending.value"
      :errors="errors"
      @close="selected = undefined"
      @submit="adjust"
    />
  </div>
</template>
