<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import FilterBar from '@shared/components/list/FilterBar.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'
const props = defineProps<{ search: string; status?: InventoryItem['status'] }>()
const emit = defineEmits<{ filter: [key: string, value: unknown]; clear: [] }>()
const { t } = useT()

const activeFilters = computed(() => {
  const filters: { key: string; label: string; value: string }[] = []
  if (props.search) filters.push({ key: 'search', label: t('common.search'), value: props.search })
  if (props.status)
    filters.push({ key: 'status', label: t('common.status'), value: t(`inventory.status.${props.status}`) })
  return filters
})
</script>

<template>
  <FilterBar class="sm:flex-wrap">
    <!-- Ô tìm co giãn trong dòng; chip không đủ chỗ thì xuống dòng riêng, không bị cắt ở mép thanh. -->
    <ListSearch
      class="sm:max-w-72 sm:grow sm:basis-40"
      :modelValue="search"
      @update:modelValue="emit('filter', 'search', $event)"
    />
    <ActiveFilterTags
      class="max-w-full flex-wrap"
      :filters="activeFilters"
      @remove="emit('filter', $event, undefined)"
      @clear="emit('clear')"
    />
  </FilterBar>
</template>
