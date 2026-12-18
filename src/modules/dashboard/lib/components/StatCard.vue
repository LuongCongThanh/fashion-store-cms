<script setup lang="ts">
import UBadge from '@nuxt/ui/components/Badge.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useFormat } from '@shared/formatting/format'

import type { ValueFormat } from '@shared/formatting/format'

/**
 * Một KPI: giá trị qua formatter chung (`hero` 4xl, hạ 3xl dưới `sm` để số tiền dài không tràn thẻ ở 375px; phụ 2xl, DESIGN.md). `delta` (%, Backend tính) hiện bằng badge
 * kèm mũi tên và câu đọc cho trình đọc màn hình; giá trị không bao giờ đổi màu theo trạng thái.
 */
const props = withDefaults(
  defineProps<{ value: number; format: ValueFormat; size?: 'hero' | 'secondary'; delta?: number }>(),
  { size: 'secondary', delta: undefined },
)
const formatter = useFormat()
const { t } = useT()

const trend = computed(() => {
  if (props.delta === undefined) return undefined
  const shown = formatter.percent(Math.abs(props.delta))
  if (props.delta > 0)
    return {
      color: 'success',
      icon: 'i-lucide-arrow-up',
      arrow: 'up',
      shown,
      said: t('dashboard.delta.up', { value: shown }),
    } as const
  if (props.delta < 0)
    return {
      color: 'error',
      icon: 'i-lucide-arrow-down',
      arrow: 'down',
      shown,
      said: t('dashboard.delta.down', { value: shown }),
    } as const
  return { color: 'neutral', icon: 'i-lucide-minus', arrow: 'flat', shown, said: shown } as const
})
</script>

<template>
  <div class="flex flex-wrap items-baseline justify-between gap-2">
    <p
      data-value
      class="font-display tabular-nums"
      :class="size === 'hero' ? 'text-3xl font-bold sm:text-4xl' : 'text-2xl font-semibold'"
    >
      {{ formatter.value(props.value, props.format) }}
    </p>
    <UBadge v-if="trend" data-delta :color="trend.color" variant="subtle" class="tabular-nums">
      <UIcon :data-arrow="trend.arrow" :name="trend.icon" class="size-3.5" aria-hidden="true" />
      <span aria-hidden="true">{{ trend.shown }}</span>
      <span class="sr-only">{{ trend.said }}</span>
    </UBadge>
  </div>
</template>
