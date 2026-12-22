<script setup lang="ts">
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import StatusBadge from '@shared/components/feedback/StatusBadge.vue'

import type { CustomerStatus } from '@modules/customers/lib/api/customers.api'

// Trạng thái Backend có thể bổ sung sau (VD Đã ẩn danh) hiện badge trung tính với giá trị thô, không vỡ giao diện.
const props = defineProps<{ status: CustomerStatus | (string & {}) }>()
const { t } = useT()

// Cùng map với Tài khoản nội bộ (DESIGN.md, Màu theo trạng thái nghiệp vụ).
const COLORS: Record<CustomerStatus, 'success' | 'warning' | 'neutral'> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  DISABLED: 'neutral',
}
const known = computed(() => (Object.hasOwn(COLORS, props.status) ? (props.status as CustomerStatus) : undefined))
const color = computed(() => (known.value ? COLORS[known.value] : 'neutral'))
const label = computed(() => (known.value ? t(`customers.status.${known.value}`) : props.status))
</script>

<template>
  <StatusBadge :label="label" :color="color" />
</template>
