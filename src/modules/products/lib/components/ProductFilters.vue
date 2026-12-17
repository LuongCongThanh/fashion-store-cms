<script setup lang="ts">
import UTabs from '@nuxt/ui/components/Tabs.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { PRODUCT_STATUSES } from '@modules/products/lib/types/product.types'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import FilterSelect from '@shared/components/list/FilterSelect.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { ProductListParams } from '@modules/products/lib/schemas/productList.schema'
const props = defineProps<{ params: ProductListParams; categories: Category[] }>()
const emit = defineEmits<{ filter: [key: string, value: unknown]; clear: [] }>()
const { t } = useT()

const statusItems = computed(() => [
  { label: t('common.all'), value: 'all' },
  ...PRODUCT_STATUSES.map((value) => ({ label: t(`products.status.${value}`), value })),
])
const categoryItems = computed(() => props.categories.map((category) => ({ label: category.name, value: category.id })))
const activeFilters = computed(() => {
  const filters: { key: string; label: string; value: string }[] = []
  if (props.params.search) filters.push({ key: 'search', label: t('common.search'), value: props.params.search })
  if (props.params.status)
    filters.push({ key: 'status', label: t('common.status'), value: t(`products.status.${props.params.status}`) })
  if (props.params.categoryId) {
    const category = props.categories.find((item) => item.id === props.params.categoryId)
    filters.push({ key: 'categoryId', label: t('products.category'), value: category?.name ?? props.params.categoryId })
  }
  return filters
})
</script>

<template>
  <div class="space-y-4">
    <UTabs
      :items="statusItems"
      :modelValue="params.status || 'all'"
      variant="link"
      :content="false"
      :ui="{
        list: 'w-full justify-start overflow-x-auto overflow-y-hidden',
        indicator: 'bottom-0',
        trigger: 'flex-none px-2 sm:px-4',
      }"
      @update:modelValue="emit('filter', 'status', $event === 'all' ? undefined : $event)"
    />
    <div class="flex flex-wrap items-end gap-3">
      <ListSearch
        :modelValue="params.search"
        size="lg"
        class="w-full sm:w-90 [&_input]:h-10"
        @update:modelValue="emit('filter', 'search', $event)"
      />

      <FilterSelect
        name="categoryId"
        class="w-full sm:w-56 [&_button]:h-10 [&_button]:text-sm"
        :label="t('products.category')"
        :modelValue="params.categoryId"
        :items="categoryItems"
        @update:modelValue="emit('filter', 'categoryId', $event)"
      />
      <ActiveFilterTags :filters="activeFilters" @remove="emit('filter', $event, undefined)" @clear="emit('clear')" />
    </div>
  </div>
</template>
