<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import ULink from '@nuxt/ui/components/Link.vue'
import { computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { FormSubmitEvent } from '@nuxt/ui'

import { useT } from '@i18n/i18n'
import PasswordRequirements from '@modules/auth/lib/components/PasswordRequirements.vue'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useSetPasswordMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { setPasswordSchema } from '@modules/auth/lib/schemas/login.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useApiErrors } from '@shared/composables/useApiErrors'

import type { SetPasswordInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const route = useRoute()
const router = useRouter()
const auth = useAuth()
const setPassword = useSetPasswordMutation(auth.setPassword)
/** Link bị từ chối (400): trạng thái do mutation khai báo (ADR 0006); lỗi khác đã toast chung. */
const { state: errorState } = useApiErrors(setPassword)
const schema = computed(() => setPasswordSchema(t))
// Token chỉ sống trong memory của view: không ghi Web Storage, log hay analytics (AC06).
const state = reactive({
  token: typeof route.query.token === 'string' ? route.query.token : '',
  password: '',
  confirmPassword: '',
})
/** Không có token và link bị Backend từ chối dùng chung một màn hình (AC04, AC05). */
const linkInvalid = computed(() => !state.token || errorState.value === 'linkRejected')
const requestResetLink = computed(() => [
  { label: t('auth.setPassword.requestResetLink'), to: { name: 'auth.forgot-password' } },
])

onMounted(() => {
  // Bỏ token khỏi thanh địa chỉ (và lịch sử) ngay sau khi đọc; giữ path và query khác.
  if (!('token' in route.query)) return
  const { token: _token, ...query } = route.query
  void router.replace({ query, hash: route.hash })
})

function onSubmit(event: FormSubmitEvent<SetPasswordInput>) {
  setPassword.mutate(
    { token: event.data.token, password: event.data.password },
    // Phiên đã mở: vào trang chủ back-office (US-1201 AC1). Header hiện email khi chưa có họ tên (UserMenu).
    { onSuccess: () => void router.replace({ name: 'home' }) },
  )
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader :title="t('auth.setPassword.title')" :description="t('auth.setPassword.subtitle')" />

    <UAlert
      v-if="linkInvalid"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-link-2-off"
      :title="t('auth.setPassword.linkInvalid')"
      :description="t('auth.setPassword.requestResetLinkNote')"
      :actions="requestResetLink"
    />

    <UForm v-else :schema="schema" :state="state" class="space-y-4" novalidate @submit="onSubmit">
      <UFormField name="password" :label="t('auth.setPassword.password')" required>
        <UInput
          v-model="state.password"
          name="password"
          type="password"
          autocomplete="new-password"
          aria-describedby="password-requirements"
          class="w-full"
        />
      </UFormField>
      <PasswordRequirements id="password-requirements" :password="state.password" />
      <UFormField name="confirmPassword" :label="t('auth.setPassword.confirmPassword')" required>
        <UInput
          v-model="state.confirmPassword"
          name="confirmPassword"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>
      <UButton type="submit" block :loading="setPassword.isPending.value" :disabled="setPassword.isPending.value">
        {{ t('auth.setPassword.submit') }}
      </UButton>
    </UForm>

    <ULink :to="{ name: 'auth.login' }" class="flex items-center gap-1 text-sm text-primary">
      {{ t('auth.forgotPassword.backToLogin') }}
    </ULink>
  </div>
</template>
