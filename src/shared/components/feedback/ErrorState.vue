<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { errorContextOf } from '@shared/api/errors/errorPolicy'

import type { MessageKey } from '@i18n/i18n'

/**
 * Chỗ trống khi query lỗi + nút Retry (§O.4, §21). Lý do lỗi đã hiện ở toast, nên ở đây chỉ nêu thao tác
 * (`meta.errorContext`, VD "Không tải được danh sách sản phẩm"), không lặp lại lý do.
 */
const props = defineProps<{ error: unknown }>()
const emit = defineEmits<{ retry: [] }>()

const { t } = useT()
// Key động (errorContext.<module>.<thao tác>) — query khai báo bằng MessageKey (vueQuery.d.ts).
const title = computed(() => t((errorContextOf(props.error) ?? 'common.loadFailed') as MessageKey))
</script>

<template>
  <UEmpty icon="i-lucide-circle-alert" :title="title">
    <template #actions>
      <UButton data-action="retry" icon="i-lucide-rotate-cw" @click="emit('retry')">
        {{ t('common.retry') }}
      </UButton>
    </template>
  </UEmpty>
</template>
