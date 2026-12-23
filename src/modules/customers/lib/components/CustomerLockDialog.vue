<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import UTextarea from '@nuxt/ui/components/Textarea.vue'
import { computed, ref, watch } from 'vue'

import { useT } from '@i18n/i18n'
import { customerLockSchema, LOCK_REASON_MAX } from '@modules/customers/lib/schemas/customerLock.schema'

/** Hộp khoá Tài khoản Khách hàng: lý do bắt buộc, giải thích hệ quả (US-1302 AC1–AC4). */
const props = defineProps<{ open: boolean; name: string; pending: boolean; apiError?: string }>()
const emit = defineEmits<{ close: []; submit: [reason: string] }>()
const { t } = useT()
const schema = computed(() => customerLockSchema(t))

const reason = ref('')
const clientError = ref<string>()
watch(
  () => props.open,
  (open) => {
    if (!open) return
    reason.value = ''
    clientError.value = undefined
  },
)
watch(reason, () => {
  clientError.value = undefined
})

function submit() {
  if (props.pending) return
  const parsed = schema.value.safeParse({ reason: reason.value })
  if (!parsed.success) {
    clientError.value = parsed.error.issues[0]?.message
    return
  }
  emit('submit', parsed.data.reason)
}
</script>

<template>
  <UModal
    :open="open"
    :title="t('customers.lockTitle', { name })"
    :description="t('customers.lockDescription')"
    :portal="false"
    @update:open="!$event && emit('close')"
  >
    <template #body>
      <form data-customer-lock class="space-y-4" novalidate @submit.prevent="submit">
        <UFormField
          :label="t('customers.reasonLabel')"
          name="reason"
          required
          :help="t('customers.reasonHelp', { count: reason.length, max: LOCK_REASON_MAX })"
          :error="clientError ?? apiError"
        >
          <UTextarea v-model="reason" name="reason" data-field="reason" :rows="3" autoresize class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton color="neutral" variant="outline" @click="emit('close')">{{ t('common.cancel') }}</UButton>
          <UButton type="submit" color="error" :loading="pending">{{ t('customers.lock') }}</UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>
