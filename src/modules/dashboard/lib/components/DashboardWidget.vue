<script setup lang="ts">
import { useT } from '@i18n/i18n'
import EmptyState from '@shared/components/feedback/EmptyState.vue'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'

/**
 * Khung một widget Dashboard: tiêu đề + đúng một trong bốn state (đang tải, lỗi có thử lại, rỗng, dữ liệu).
 * Lỗi của widget này không ảnh hưởng widget khác; lý do lỗi đã ở toast (ADR 0006).
 */
const props = defineProps<{ title: string; pending?: boolean; error?: unknown; empty?: boolean }>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useT()
</script>

<template>
  <section class="flex min-w-0 flex-col gap-4 rounded-lg border border-default bg-default p-5">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-base font-semibold">{{ props.title }}</h2>
      <slot name="actions" />
    </div>
    <LoadingState v-if="props.pending" />
    <ErrorState v-else-if="props.error" :error="props.error" @retry="emit('retry')" />
    <EmptyState v-else-if="props.empty" :title="t('common.empty')" />
    <slot v-else />
  </section>
</template>
