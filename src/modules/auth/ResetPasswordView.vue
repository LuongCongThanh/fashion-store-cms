<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import ULink from '@nuxt/ui/components/Link.vue'
import { computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'

import type { FormSubmitEvent } from '@nuxt/ui'

import { useT } from '@i18n/i18n'
import { useSetPasswordMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { resetPasswordSchema } from '@modules/auth/lib/schemas/login.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useApiErrors } from '@shared/composables/useApiErrors'

import type { ResetPasswordInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const route = useRoute()
const setPassword = useSetPasswordMutation()
/** Token bị từ chối: trạng thái do mutation khai báo (ADR 0006); lỗi khác đã toast chung. */
const { state: errorState } = useApiErrors(setPassword)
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
const requestNewLink = computed(() => [
  { label: t('auth.resetPassword.requestNewLink'), to: { name: 'auth.forgot-password' } },
])

function onSubmit(event: FormSubmitEvent<ResetPasswordInput>) {
  setPassword.mutate({ token: event.data.token, password: event.data.password })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('auth.resetPassword.title')" :description="t('auth.resetPassword.subtitle')" />

    <UAlert
      v-if="setPassword.isSuccess.value"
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
      v-else-if="errorState === 'linkRejected'"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-link-2-off"
      :title="t('auth.resetPassword.linkRejected')"
      :actions="requestNewLink"
    />

    <UForm v-else :schema="schema" :state="state" class="space-y-4" novalidate @submit="onSubmit">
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
      <UButton type="submit" block :loading="setPassword.isPending.value" :disabled="setPassword.isPending.value">
        {{ t('auth.resetPassword.submit') }}
      </UButton>
    </UForm>

    <ULink :to="{ name: 'auth.login' }" class="flex items-center gap-1 text-sm text-primary">
      {{ t('auth.forgotPassword.backToLogin') }}
    </ULink>
  </div>
</template>
