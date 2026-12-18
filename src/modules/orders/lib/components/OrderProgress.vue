<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { ORDER_STATUSES } from '@modules/orders/lib/types/order.types'

import type { OrderStatus } from '@modules/orders/lib/types/order.types'

const props = defineProps<{ status: OrderStatus }>()
/** CANCELLED / RETURNED_TO_SENDER là trạng thái kết thúc: hiện alert thay cho thanh. */
const TERMINAL = { CANCELLED: 'error', RETURNED_TO_SENDER: 'neutral' } as const
const isTerminal = (status: OrderStatus): status is keyof typeof TERMINAL => status in TERMINAL
/**
 * Luồng chính lấy từ ORDER_STATUSES trừ trạng thái kết thúc. Thêm trạng thái trong luồng chỉ sửa ORDER_STATUSES;
 * thêm trạng thái kết thúc (ví dụ REFUNDED) phải thêm cả vào TERMINAL, nếu không nó hiện thành một bước.
 */
const STEPS: OrderStatus[] = ORDER_STATUSES.filter((status) => !isTerminal(status))

const { t } = useT()

const terminal = computed(() => (isTerminal(props.status) ? props.status : null))
const currentIndex = computed(() => STEPS.indexOf(props.status))
const steps = computed(() =>
  STEPS.map((status, index) => ({
    status,
    state: index < currentIndex.value ? 'done' : index === currentIndex.value ? 'current' : 'upcoming',
  })),
)
</script>

<template>
  <UAlert
    v-if="terminal"
    role="status"
    variant="subtle"
    :color="TERMINAL[terminal]"
    icon="i-lucide-circle-alert"
    :title="t(`orders.terminal.${terminal}`)"
  />
  <!-- DESIGN.md: các bước bằng nhau; đã qua và hiện tại tô bg-primary, bước sau bg-accented. Nhãn xuống dòng ở 375px. -->
  <ol
    v-else
    :aria-label="t('orders.progress')"
    class="grid auto-cols-fr grid-flow-col gap-1 text-xs sm:gap-2 sm:text-sm"
  >
    <li
      v-for="step in steps"
      :key="step.status"
      :data-state="step.state"
      :aria-current="step.state === 'current' ? 'step' : undefined"
      class="space-y-1.5"
    >
      <span
        data-bar
        aria-hidden="true"
        class="block h-1.5 rounded-full"
        :class="step.state === 'upcoming' ? 'bg-accented' : 'bg-primary'"
      />
      <span
        class="block wrap-break-word hyphens-auto"
        :class="{
          'text-default': step.state === 'done',
          'font-semibold text-highlighted': step.state === 'current',
          'text-muted': step.state === 'upcoming',
        }"
      >
        {{ t(`orders.status.${step.status}`) }}
      </span>
    </li>
  </ol>
</template>
