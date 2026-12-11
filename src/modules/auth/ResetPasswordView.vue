<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import ULink from '@nuxt/ui/components/Link.vue'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import type { FormSubmitEvent } from '@nuxt/ui'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { resetPasswordSchema } from '@modules/auth/lib/schemas/login.schema'
import { isApiError } from '@shared/api/errors/apiError'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useNotify } from '@shared/composables/useNotify'

import type { ResetPasswordInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const route = useRoute()
const auth = useAuth()
const notifier = useNotify()
const schema = computed(() => resetPasswordSchema(t))
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const state = reactive({ token: '', password: '', confirmPassword: '' })
watch(
  token,
  (value) => {
    state.token = value
  },
  { immediate: true },
)
const submitting = ref(false)
const complete = ref(false)
/** BE từ chối token (400: sai/hết hạn/đã dùng): báo tại chỗ + dẫn sang yêu cầu link mới, không toast chung chung. */
const linkRejected = ref(false)
const requestNewLink = computed(() => [
  { label: t('auth.resetPassword.requestNewLink'), to: { name: 'auth.forgot-password' } },
])

async function onSubmit(event: FormSubmitEvent<ResetPasswordInput>) {
  submitting.value = true
  linkRejected.value = false
  try {
    await auth.setPassword({ token: event.data.token, password: event.data.password })
    complete.value = true
  } catch (error) {
    // BE trả 400 'Invalid or expired token' cho token sai/hết hạn/đã dùng.
    if (isApiError(error) && error.status === 400) linkRejected.value = true
    else notifier.error(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('auth.resetPassword.title')" :description="t('auth.resetPassword.subtitle')" />

    <UAlert
      v-if="complete"
      color="success"
      variant="subtle"
      icon="i-lucide-circle-check"
      :title="t('auth.resetPassword.complete')"
    />

    <UAlert
      v-else-if="!token"
      color="error"
      variant="subtle"
      icon="i-lucide-link-2-off"
      :title="t('auth.resetPassword.missingToken')"
      :actions="requestNewLink"
    />

    <UAlert
      v-else-if="linkRejected"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-link-2-off"
      :title="t('auth.resetPassword.linkRejected')"
      :actions="requestNewLink"
    />

    <UForm v-else :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
      <UFormField name="password" :label="t('auth.resetPassword.password')" required>
        <UInput v-model="state.password" name="password" type="password" autocomplete="new-password" class="w-full" />
      </UFormField>
      <UFormField name="confirmPassword" :label="t('auth.resetPassword.confirmPassword')" required>
        <UInput
          v-model="state.confirmPassword"
          name="confirmPassword"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>
      <UButton type="submit" block :loading="submitting" :disabled="submitting">
        {{ t('auth.resetPassword.submit') }}
      </UButton>
    </UForm>

    <ULink :to="{ name: 'auth.login' }" class="flex items-center gap-1 text-sm text-primary">
      {{ t('auth.forgotPassword.backToLogin') }}
    </ULink>
  </div>
</template>
