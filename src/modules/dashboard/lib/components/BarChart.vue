<script setup lang="ts">
import UChart from '@nuxt/ui/components/Chart.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useFormat } from '@shared/formatting/format'

import type { ValueFormat } from '@shared/formatting/format'

/**
 * Biểu đồ cột của Dashboard (DESIGN.md, Chart): cột cao nhất tô `primary`, còn lại `accented`, không legend,
 * luôn có câu tóm tắt điểm cao nhất. UChart tô màu theo series, nên điểm cao nhất nằm ở series `peak`, các điểm
 * khác ở series `rest`, xếp chồng để mỗi nhãn vẫn là một cột.
 */
const props = defineProps<{ points: { label: string; value: number }[]; title: string; format: ValueFormat }>()
const { t } = useT()
const formatter = useFormat()

const peak = computed(() => props.points.reduce((best, point) => (point.value > best.value ? point : best)))
const data = computed(() =>
  props.points.map((point) => ({
    label: point.label,
    peak: point === peak.value ? point.value : undefined,
    rest: point === peak.value ? undefined : point.value,
  })),
)
const categories = computed(() => [
  { key: 'rest' as const, label: props.title, color: 'var(--ui-bg-accented)' },
  { key: 'peak' as const, label: t('dashboard.chartPeakSeries'), color: 'primary' },
])
const caption = computed(() =>
  t('dashboard.chartPeak', { label: peak.value.label, value: formatter.value(peak.value.value, props.format) }),
)
</script>

<template>
  <figure :aria-label="title" class="space-y-2">
    <UChart
      type="bar"
      :data="data"
      index="label"
      :categories="categories"
      stacked
      :legend="false"
      :yAxis="false"
      :height="200"
      :format="(value: number) => formatter.value(value, format)"
      :aria-label="title"
      :aria-description="caption"
    />
    <figcaption class="text-sm text-muted tabular-nums">{{ caption }}</figcaption>
  </figure>
</template>
