<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { SEARCH_MAX } from '@modules/customers/lib/schemas/customerList.schema'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import FilterBar from '@shared/components/list/FilterBar.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'

import type { CustomerStatus } from '@modules/customers/lib/api/customers.api'

const props = defineProps<{ search: string; status?: CustomerStatus }>()
const emit = defineEmits<{ filter: [key: string, value: unknown]; clear: [] }>()
const { t } = useT()

const activeFilters = computed(() => {
  const filters: { key: string; label: string; value: string }[] = []
  if (props.search) filters.push({ key: 'search', label: t('common.search'), value: props.search })
  if (props.status)
    filters.push({ key: 'status', label: t('common.status'), value: t(`customers.status.${props.status}`) })
  return filters
})
</script>

<template>
  <FilterBar class="sm:flex-wrap">
    <!-- Ô tìm co giãn trong dòng; chip không đủ chỗ thì xuống dòng riêng, không bị cắt ở mép thanh. -->
    <!-- Ghi đè placeholder và nhãn chung của ListSearch: ô này chỉ tìm theo email hoặc số điện thoại.
         maxlength cùng giới hạn `q` của Backend: quá giới hạn thì URL không hợp lệ và bộ lọc bị bỏ lặng lẽ. -->
    <ListSearch
      class="sm:max-w-72 sm:grow sm:basis-40"
      :maxlength="SEARCH_MAX"
      :modelValue="search"
      :placeholder="t('customers.searchPlaceholder')"
      :aria-label="t('customers.searchPlaceholder')"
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
