<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useCategoriesQuery } from '@modules/categories/lib/queries/useCategoriesQuery'
import ProductFilters from '@modules/products/lib/components/ProductFilters.vue'
import ProductTable from '@modules/products/lib/components/ProductTable.vue'
import { useProductQuery } from '@modules/products/lib/queries/useProductQuery'
import { useProductsQuery } from '@modules/products/lib/queries/useProductsQuery'
import { productListSchema } from '@modules/products/lib/schemas/productList.schema'
import { PRODUCT_STATUSES } from '@modules/products/lib/types/product.types'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import SavedFilterTabs from '@shared/components/list/SavedFilterTabs.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
import { useFormat } from '@shared/formatting/format'

const { t } = useT()
const { can } = useAuth()
const { params, setFilter, filterLocation, setPage, reset } = useListState(productListSchema)
const format = useFormat()
const query = useProductsQuery(params)
const categories = useCategoriesQuery()
const router = useRouter()
const statusTabs = computed(() =>
  [undefined, ...PRODUCT_STATUSES].map((status) => ({
    key: status ?? 'all',
    label: status ? t(`products.status.${status}`) : t('common.all'),
    to: filterLocation('status', status),
    current: params.value.status === status,
  })),
)
const previewId = ref('')
const detail = useProductQuery(previewId)
watch(params, () => {
  previewId.value = ''
})
function navigate(id: string, tab: string) {
  return router.push({ path: '/products/' + encodeURIComponent(id) + '/edit', query: { tab } })
}
</script>

<template>
  <div class="-mx-4 -mt-4 space-y-6 lg:-mx-6 lg:-mt-6">
    <PageHeader
      class="flex-wrap items-center max-sm:[&_h1]:text-lg"
      :title="
        query.data.value
          ? t('dashboard.products') + ' · ' + format.number(query.data.value.meta.total)
          : t('dashboard.products')
      "
    >
      <template #actions>
        <UButton
          v-if="can('CATALOG_PRODUCT_MANAGE')"
          size="lg"
          class="h-10 shrink-0 whitespace-nowrap max-sm:text-xs"
          icon="i-lucide-plus"
          to="/products/new"
          >{{ t('catalog.addProduct') }}</UButton
        >
      </template>
    </PageHeader>
    <ErrorState v-if="categories.isError.value" :error="categories.error.value" @retry="categories.refetch()" />
    <SavedFilterTabs :label="t('common.statusTabs')" :items="statusTabs" />
    <ProductFilters :params="params" :categories="categories.data.value ?? []" @filter="setFilter" @clear="reset" />
    <ProductTable
      :canWrite="can('CATALOG_PRODUCT_MANAGE')"
      :previewId="previewId"
      :detail="detail.data.value"
      :detailLoading="detail.isPending.value"
      :detailError="detail.error.value"
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :categories="categories.data.value ?? []"
      @preview="previewId = previewId === $event ? '' : $event"
      @retryDetail="detail.refetch()"
      @navigate="navigate"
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
