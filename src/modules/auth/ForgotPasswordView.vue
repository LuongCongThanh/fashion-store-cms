<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import ULink from '@nuxt/ui/components/Link.vue'
import { computed, reactive } from 'vue'

import type { FormSubmitEvent } from '@nuxt/ui'

import { useT } from '@i18n/i18n'
import { useForgotPasswordMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { forgotPasswordSchema } from '@modules/auth/lib/schemas/login.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'

import type { ForgotPasswordInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const request = useForgotPasswordMutation()

const schema = computed(() => forgotPasswordSchema(t))

const state = reactive({ email: '' })

function onSubmit(event: FormSubmitEvent<ForgotPasswordInput>) {
  request.mutate(event.data.email)
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('auth.forgotPassword.title')" :description="t('auth.forgotPassword.subtitle')" />

    <UAlert
      v-if="request.isSuccess.value"
      color="success"
      variant="subtle"
      icon="i-lucide-mail-check"
      :title="t('auth.forgotPassword.sent')"
    />

    <UForm v-else :schema="schema" :state="state" class="space-y-4" novalidate @submit="onSubmit">
      <UFormField name="email" :label="t('auth.login.email')">
        <UInput v-model="state.email" name="email" type="email" autocomplete="email" class="w-full" autofocus />
      </UFormField>
      <UButton type="submit" block :loading="request.isPending.value" :disabled="request.isPending.value">{{
        t('auth.forgotPassword.submit')
      }}</UButton>
    </UForm>

    <ULink :to="{ name: 'auth.login' }" class="flex items-center gap-1 text-sm text-primary">
      {{ t('auth.forgotPassword.backToLogin') }}
    </ULink>
  </div>
</template>
