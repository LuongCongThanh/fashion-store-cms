<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/composables/useAuth'
import { useCategoriesQuery } from '@modules/categories/queries/useCategoriesQuery'
import ProductFilters from '@modules/products/product-list/components/ProductFilters.vue'
import ProductTable from '@modules/products/product-list/components/ProductTable.vue'
import { useProductsQuery } from '@modules/products/product-list/queries/useProductsQuery'
import { productListSchema } from '@modules/products/product-list/schemas/productList.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'

const { t } = useT()
const { can } = useAuth()
const { params, setFilter, setPage, reset } = useListState(productListSchema)
const query = useProductsQuery(params)
const categories = useCategoriesQuery()
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('dashboard.products')">
      <template #actions>
        <UButton v-if="can('CATALOG_PRODUCT_MANAGE')" to="/products/new">{{ t('common.create') }}</UButton>
      </template>
    </PageHeader>
    <ProductFilters :params="params" :categories="categories.data.value ?? []" @filter="setFilter" @clear="reset" />
    <ProductTable
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :categories="categories.data.value ?? []"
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
