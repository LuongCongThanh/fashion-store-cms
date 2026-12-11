<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import { computed, reactive, useTemplateRef, watch } from 'vue'

import type { Form, FormSubmitEvent } from '@nuxt/ui'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useChangePasswordMutation, useUpdateProfileMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { changePasswordSchema, profileSchema } from '@modules/auth/lib/schemas/profile.schema'
import FormSection from '@shared/components/form/FormSection.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useNotify } from '@shared/composables/useNotify'

import type { ChangePasswordInput, ProfileInput } from '@modules/auth/lib/schemas/profile.schema'

const { t } = useT()
const auth = useAuth()
const notifier = useNotify()

const user = computed(() => auth.user.value)
const roleLabel = computed(() => (user.value?.role === 'ADMIN' ? t('auth.roles.admin') : t('auth.roles.staff')))

// --- Hồ sơ: chỉ họ tên sửa được; email và Vai trò chỉ đọc (US-1204 AC1).
const profile = reactive({ fullName: '' })
watch(
  () => user.value?.name,
  (name) => {
    profile.fullName = name ?? ''
  },
  { immediate: true },
)
const profileSchemaT = computed(() => profileSchema(t))
const profileDirty = computed(() => profile.fullName.trim() !== (user.value?.name ?? ''))
const updateProfile = useUpdateProfileMutation(auth.updateProfile)

function saveProfile(event: FormSubmitEvent<ProfileInput>) {
  updateProfile.mutate(
    { fullName: event.data.fullName },
    {
      onSuccess: () => {
        notifier.success('common.saved')
      },
    },
  )
}

// --- Đổi mật khẩu (BR-AUTH-03). Backend đăng xuất mọi thiết bị khác, phiên này nhận token mới.
const passwordForm = useTemplateRef<Form<ReturnType<typeof changePasswordSchema>>>('passwordForm')
const password = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
const passwordSchemaT = computed(() => changePasswordSchema(t))
const changePasswordMutation = useChangePasswordMutation(auth.changePassword)
/** Sai mật khẩu hiện tại: lỗi field do mutation khai báo (ADR 0006). */
const { fieldErrors: passwordErrors } = useApiErrors(changePasswordMutation)

function changePassword(event: FormSubmitEvent<ChangePasswordInput>) {
  changePasswordMutation.mutate(
    { currentPassword: event.data.currentPassword, newPassword: event.data.newPassword },
    {
      onSuccess: () => {
        Object.assign(password, { currentPassword: '', newPassword: '', confirmPassword: '' })
        passwordForm.value?.clear()
        notifier.success('auth.profile.passwordChanged')
      },
    },
  )
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-4">
    <PageHeader :title="t('auth.profile.title')" />

    <FormSection :title="t('auth.profile.details')">
      <UForm :schema="profileSchemaT" :state="profile" class="space-y-4" @submit="saveProfile">
        <UFormField name="fullName" :label="t('auth.profile.fullName')" required>
          <UInput v-model="profile.fullName" name="fullName" autocomplete="name" class="w-full sm:w-80" />
        </UFormField>
        <dl class="grid gap-2 text-sm sm:grid-cols-[8rem_1fr]">
          <dt class="text-muted">{{ t('auth.login.email') }}</dt>
          <dd>{{ user?.email }}</dd>
          <dt class="text-muted">{{ t('auth.profile.role') }}</dt>
          <dd>{{ roleLabel }}</dd>
        </dl>
        <UButton type="submit" :disabled="!profileDirty" :loading="updateProfile.isPending.value">
          {{ t('common.save') }}
        </UButton>
      </UForm>
    </FormSection>

    <FormSection :title="t('auth.profile.changePassword')" :description="t('auth.profile.changePasswordHint')">
      <UForm ref="passwordForm" :schema="passwordSchemaT" :state="password" class="space-y-4" @submit="changePassword">
        <UFormField
          name="currentPassword"
          :label="t('auth.profile.currentPassword')"
          :error="passwordErrors.currentPassword"
          required
        >
          <UInput
            v-model="password.currentPassword"
            name="currentPassword"
            type="password"
            autocomplete="current-password"
            class="w-full sm:w-80"
          />
        </UFormField>
        <UFormField
          name="newPassword"
          :label="t('auth.profile.newPassword')"
          :help="t('auth.validation.passwordPolicy')"
          required
        >
          <UInput
            v-model="password.newPassword"
            name="newPassword"
            type="password"
            autocomplete="new-password"
            class="w-full sm:w-80"
          />
        </UFormField>
        <UFormField name="confirmPassword" :label="t('auth.resetPassword.confirmPassword')" required>
          <UInput
            v-model="password.confirmPassword"
            name="confirmPassword"
            type="password"
            autocomplete="new-password"
            class="w-full sm:w-80"
          />
        </UFormField>
        <UButton type="submit" :loading="changePasswordMutation.isPending.value">{{
          t('auth.profile.changePasswordSubmit')
        }}</UButton>
      </UForm>
    </FormSection>
  </div>
</template>
