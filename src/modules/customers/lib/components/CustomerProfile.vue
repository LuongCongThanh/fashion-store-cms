<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useFormat } from '@shared/formatting/format'

import type { CustomerDetail } from '@modules/customers/lib/api/customers.api'

/** Thông tin Khách hàng chỉ đọc (US-1301 AC2–AC3): không có sổ địa chỉ, không có form sửa. */
const props = defineProps<{ customer: CustomerDetail }>()
const { t } = useT()
const format = useFormat()
const signInMethods = computed(() =>
  props.customer.signInMethods.length
    ? props.customer.signInMethods.map((method) => t(`customers.signIn.${method}`)).join(', ')
    : t('customers.signIn.none'),
)
</script>

<template>
  <dl data-customer-profile class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
    <dt class="text-muted">{{ t('auth.login.email') }}</dt>
    <dd class="break-all">{{ customer.email }}</dd>
    <dt class="text-muted">{{ t('customers.phone') }}</dt>
    <dd class="tabular-nums">{{ customer.phone ?? '—' }}</dd>
    <dt class="text-muted">{{ t('common.createdAt') }}</dt>
    <dd class="tabular-nums">{{ format.dateTime(customer.createdAt) }}</dd>
    <dt class="text-muted">{{ t('customers.signInMethods') }}</dt>
    <dd>{{ signInMethods }}</dd>
  </dl>
</template>
