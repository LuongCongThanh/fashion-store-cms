<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { useTemplateRef } from 'vue'

import { useT } from '@i18n/i18n'
import { focusField } from '@shared/form/focusFirstError'

/** Một lỗi trong summary: `name` là tên field để focus, `label` là nhãn field người dùng thấy. */
export interface FormErrorSummaryItem {
  name: string
  label?: string
  message: string
}

defineProps<{ errors: FormErrorSummaryItem[] }>()
const { t } = useT()
const root = useTemplateRef<HTMLElement>('root')

/** Đưa focus vào chính summary: dùng khi lỗi không gắn với field nào trên form (ví dụ 422 trả `slug`). */
function focusSummary() {
  root.value?.focus()
}
defineExpose({ focus: focusSummary })

// Focus field trong form chứa summary; summary đứng ngoài form thì tìm trong cả trang. Không có field thì focus summary.
function focus(name: string) {
  if (!focusField(root.value?.closest('form') ?? document, name)) focusSummary()
}
</script>

<template>
  <div v-if="errors.length" ref="root" role="alert" tabindex="-1">
    <UAlert
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('common.errorSummary', { count: errors.length })"
    >
      <template #description>
        <ul class="mt-1 space-y-1">
          <li v-for="error in errors" :key="error.name">
            <UButton
              type="button"
              variant="link"
              color="neutral"
              class="p-0 text-left"
              @click="focus(error.name)"
              >{{ error.label ? `${error.label}: ${error.message}` : error.message }}</UButton
            >
          </li>
        </ul>
      </template>
    </UAlert>
  </div>
</template>
