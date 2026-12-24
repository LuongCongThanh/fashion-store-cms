<script setup lang="ts">
import { computed, h } from 'vue'

import type { TableColumn } from '@nuxt/ui/components/Table.vue'

import { useT } from '@i18n/i18n'
import ProductStatusBadge from '@modules/products/lib/components/common/ProductStatusBadge.vue'
import ProductPreview from '@modules/products/lib/components/ProductPreview.vue'
import { HIDDEN_SM, PINNED_RIGHT } from '@shared/components/table/columnMeta'
import DataTable from '@shared/components/table/DataTable.vue'
import RowActions from '@shared/components/table/RowActions.vue'
import { useFormat } from '@shared/formatting/format'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { ProductDetail, ProductListItem } from '@modules/products/lib/api/products.api'

const props = defineProps<{
  data: ProductListItem[]
  loading: boolean
  error?: unknown
  categories: Category[]
  canWrite: boolean
  previewId: string
  detail?: ProductDetail
  detailError?: unknown
  detailLoading: boolean
}>()
const emit = defineEmits<{ retry: []; preview: [id: string]; retryDetail: []; navigate: [id: string, tab: string] }>()
const { t } = useT()
const format = useFormat()
const categoryName = computed(() => new Map(props.categories.map((category) => [category.id, category.name])))
const columns = computed<TableColumn<ProductListItem>[]>(() => [
  {
    accessorKey: 'name',
    header: t('dashboard.products'),
    cell: ({ row }) =>
      h(ProductPreview, {
        item: row.original,
        category: categoryName.value.get(row.original.categoryId),
        key: row.original.id,
        open: props.previewId === row.original.id,
        detail: props.detail,
        error: props.detailError,
        loading: props.detailLoading,
        onToggle: () => {
          emit('preview', row.original.id)
        },
        onRetry: () => {
          emit('retryDetail')
        },
      }),
  },
  {
    accessorKey: 'categoryId',
    meta: HIDDEN_SM,
    header: t('products.category'),
    cell: ({ row }) => {
      const name = categoryName.value.get(row.original.categoryId)
      return name ? h('span', { class: 'block max-w-48 truncate', title: name }, name) : '—'
    },
  },
  {
    accessorKey: 'status',
    meta: HIDDEN_SM,
    header: t('common.status'),
    cell: ({ row }) => h(ProductStatusBadge, { class: 'text-[13px] px-2.5 py-1', status: row.original.status }),
  },
  {
    accessorKey: 'updatedAt',
    meta: HIDDEN_SM,
    header: t('products.updatedAt'),
    cell: ({ row }) => format.dateTime(row.original.updatedAt),
  },
  {
    id: 'actions',
    meta: PINNED_RIGHT,
    header: () => h('span', { class: 'max-sm:sr-only' }, t('common.actions')),
    cell: ({ row }) =>
      h(RowActions, {
        label: t('common.actions') + ' · ' + row.original.name,
        actions: [
          { id: 'info', label: props.canWrite ? t('common.edit') : t('common.view'), allowed: true },
          { id: 'variants', label: t('products.variants'), allowed: true },
          { id: 'images', label: t('products.images'), allowed: true },
        ],
        onAction: (tab: string) => {
          emit('navigate', row.original.id, tab)
        },
      }),
  },
])
</script>

<template>
  <DataTable
    class="[&_td]:h-13 sm:[&_td]:text-[15px] [&_td_a]:font-semibold [&_th]:h-11 [&_th]:text-[13px]"
    :data="data"
    :columns="columns"
    :loading="loading"
    :error="error"
    @retry="emit('retry')"
  />
</template>
