<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import { computed, ref, useId } from 'vue'

import { useT } from '@i18n/i18n'
import ActiveFilterTags from '@shared/components/list/ActiveFilterTags.vue'
import FilterBar from '@shared/components/list/FilterBar.vue'
import FilterDateRange from '@shared/components/list/FilterDateRange.vue'
import FilterSelect from '@shared/components/list/FilterSelect.vue'
import ListSearch from '@shared/components/list/ListSearch.vue'
import { useFormat } from '@shared/formatting/format'

import type { OrderListParams } from '@modules/orders/lib/schemas/orderList.schema'
const props = defineProps<{ params: OrderListParams }>()
const emit = defineEmits<{ filter: [key: string, value: unknown]; clear: [] }>()
const { t } = useT()
const format = useFormat()

const PAYMENT_STATUSES = ['paid', 'unpaid', 'refunded'] as const
/** Bộ lọc nằm sau nút "Bộ lọc khác" (DESIGN.md mục Thanh lọc); hàng đang đóng thì chip vẫn cho thấy giá trị. */
const MORE_FILTERS = ['from', 'to', 'customerId', 'minAmount', 'maxAmount'] as const
const moreId = useId()
const moreOpen = ref(false)
const moreCount = computed(() => MORE_FILTERS.filter((key) => isSet(props.params[key])).length)
const paymentItems = computed(() =>
  PAYMENT_STATUSES.map((value) => ({ label: t(`orders.paymentStatus.${value}`), value })),
)
const activeFilters = computed(() => {
  const { search, status, paymentStatus, from, to, customerId, minAmount, maxAmount } = props.params
  return [
    { key: 'search', label: t('common.search'), value: search },
    { key: 'status', label: t('common.status'), value: status && t(`orders.status.${status}`) },
    {
      key: 'paymentStatus',
      label: t('orders.paymentStatusLabel'),
      value: paymentStatus && t(`orders.paymentStatus.${paymentStatus}`),
    },
    { key: 'from', label: t('common.from'), value: from && format.date(from) },
    { key: 'to', label: t('common.to'), value: to && format.date(to) },
    { key: 'customerId', label: t('orders.customerIdLabel'), value: customerId },
    { key: 'minAmount', label: t('orders.minAmountLabel'), value: isSet(minAmount) ? format.money(minAmount) : '' },
    { key: 'maxAmount', label: t('orders.maxAmountLabel'), value: isSet(maxAmount) ? format.money(maxAmount) : '' },
  ].flatMap(({ value, ...filter }) => (value ? [{ ...filter, value }] : []))
})

/** `0` là một giá trị lọc thật. */
function isSet(value: number | string | undefined) {
  return value !== undefined && value !== ''
}
</script>

<template>
  <div class="space-y-3">
    <!-- Ba control đã chiếm gần hết thanh ở 640px: chip không đủ chỗ thì xuống dòng riêng, không bị cắt ở mép thanh. -->
    <FilterBar class="sm:flex-wrap">
      <ListSearch
        class="sm:max-w-72 sm:grow sm:basis-48"
        :modelValue="params.search"
        @update:modelValue="emit('filter', 'search', $event)"
      />
      <FilterSelect
        name="paymentStatus"
        :label="t('orders.payment')"
        :modelValue="params.paymentStatus"
        :items="paymentItems"
        @update:modelValue="emit('filter', 'paymentStatus', $event)"
      />
      <UButton
        color="neutral"
        variant="outline"
        size="sm"
        class="shrink-0 max-sm:justify-center"
        :aria-expanded="moreOpen"
        :aria-controls="moreId"
        @click="moreOpen = !moreOpen"
        >{{ moreCount ? t('orders.moreFiltersActive', { count: moreCount }) : t('orders.moreFilters') }}</UButton
      >
      <ActiveFilterTags
        class="max-w-full flex-wrap"
        :filters="activeFilters"
        @remove="emit('filter', $event, undefined)"
        @clear="emit('clear')"
      />
    </FilterBar>
    <!-- v-show: giá trị đang gõ còn nguyên khi đóng mở. -->
    <FilterBar v-show="moreOpen" :id="moreId" class="sm:flex-wrap max-sm:[&_div:has(>input)]:w-full">
      <FilterDateRange :from="params.from" :to="params.to" @filter="(key, value) => emit('filter', key, value)" />
      <UFormField
        v-for="key in ['customerId', 'minAmount', 'maxAmount'] as const"
        :key="key"
        :label="t(`orders.${key}`)"
        :name="key"
        size="sm"
      >
        <UInput
          :name="key"
          :type="key === 'customerId' ? 'text' : 'number'"
          min="0"
          :modelValue="params[key]"
          class="w-full sm:w-32"
          @change="emit('filter', key, ($event.target as HTMLInputElement).value)"
        />
      </UFormField>
    </FilterBar>
  </div>
</template>
