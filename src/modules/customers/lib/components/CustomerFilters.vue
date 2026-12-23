<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { CUSTOMER_STATUSES, SEARCH_MAX } from '@modules/customers/lib/schemas/customerList.schema'
import FilterBar from '@shared/components/list/FilterBar.vue'
import FilterSelect from '@shared/components/list/FilterSelect.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'

import type { CustomerStatus } from '@modules/customers/lib/api/customers.api'

defineProps<{ search: string; status?: CustomerStatus }>()
const emit = defineEmits<{ filter: [key: string, value: unknown] }>()
const { t } = useT()

const statusItems = computed(() => CUSTOMER_STATUSES.map((value) => ({ label: t(`customers.status.${value}`), value })))
</script>

<template>
  <FilterBar>
    <!-- Ghi đè placeholder và nhãn chung của ListSearch: ô này chỉ tìm theo email hoặc số điện thoại.
         maxlength cùng giới hạn `q` của Backend: quá giới hạn thì URL không hợp lệ và bộ lọc bị bỏ lặng lẽ. -->
    <ListSearch
      class="w-72 shrink-0"
      :maxlength="SEARCH_MAX"
      :modelValue="search"
      :placeholder="t('customers.searchPlaceholder')"
      :aria-label="t('customers.searchPlaceholder')"
      @update:modelValue="emit('filter', 'search', $event)"
    />
    <FilterSelect
      name="status"
      :label="t('common.status')"
      :modelValue="status"
      :items="statusItems"
      @update:modelValue="emit('filter', 'status', $event)"
    />
  </FilterBar>
</template>
