<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import VoucherFilters from '@modules/vouchers/lib/components/VoucherFilters.vue'
import VoucherTable from '@modules/vouchers/lib/components/VoucherTable.vue'
import { useVouchersQuery } from '@modules/vouchers/lib/queries/useVouchersQuery'
import { VOUCHER_STATUSES, voucherListSchema } from '@modules/vouchers/lib/schemas/voucher.schema'
import SavedFilterTabs from '@shared/components/list/SavedFilterTabs.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { can } = useAuth()
const { params, setFilter, filterLocation, setPage, reset } = useListState(voucherListSchema)
const query = useVouchersQuery(params)

const statusTabs = computed(() =>
  [undefined, ...VOUCHER_STATUSES].map((status) => ({
    key: status ?? 'all',
    label: status ? t(`vouchers.status.${status}`) : t('common.all'),
    to: filterLocation('status', status),
    current: params.value.status === status,
  })),
)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('vouchers.title')">
      <template #actions>
        <UButton v-if="can('PRICING_VOUCHER_MANAGE')" to="/vouchers/new">{{ t('common.create') }}</UButton>
      </template>
    </PageHeader>
    <SavedFilterTabs :label="t('common.statusTabs')" :items="statusTabs" />
    <VoucherFilters :search="params.search" :status="params.status" @filter="setFilter" @clear="reset" />
    <VoucherTable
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
