<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UModal from '@nuxt/ui/components/Modal.vue'

import { useT } from '@i18n/i18n'

const props = defineProps<{
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  color?: 'error' | 'primary'
}>()
const emit = defineEmits<{ close: [confirmed: boolean] }>()

const { t } = useT()
// Tiêu đề/mô tả có thể chứa chuỗi liền rất dài (email): cho xuống dòng ở bất kỳ đâu, chừa lề phải cho nút đóng.
const DIALOG_UI = { title: 'pe-8 wrap-anywhere', description: 'wrap-anywhere' }
</script>

<template>
  <UModal
    :title="props.title"
    :description="props.description"
    :dismissible="true"
    :ui="DIALOG_UI"
    @update:open="(open: boolean) => !open && emit('close', false)"
  >
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" @click="emit('close', false)">
          {{ props.cancelLabel ?? t('common.cancel') }}
        </UButton>
        <UButton :color="props.color ?? 'primary'" @click="emit('close', true)">
          {{ props.confirmLabel ?? t('common.confirm') }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
