<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import FilterBar from '@shared/components/list/FilterBar.vue'
import FilterSelect from '@shared/components/list/FilterSelect.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'

import type { Category } from '@modules/categories/lib/api/categories.api'
import type { ProductListParams } from '@modules/products/lib/schemas/productList.schema'
const props = defineProps<{ params: ProductListParams; categories: Category[] }>()
const emit = defineEmits<{ filter: [key: string, value: unknown]; clear: [] }>()
const { t } = useT()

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
  <FilterBar>
    <ListSearch
      :modelValue="params.search"
      size="lg"
      class="shrink-0 sm:w-90 [&_input]:h-10"
      @update:modelValue="emit('filter', 'search', $event)"
    />
    <FilterSelect
      name="categoryId"
      class="shrink-0 sm:w-56 [&_button]:h-10 [&_button]:text-sm"
      :label="t('products.category')"
      :modelValue="params.categoryId"
      :items="categoryItems"
      @update:modelValue="emit('filter', 'categoryId', $event)"
    />
    <ActiveFilterTags
      class="sm:h-10"
      :filters="activeFilters"
      @remove="emit('filter', $event, undefined)"
      @clear="emit('clear')"
    />
  </FilterBar>
</template>
