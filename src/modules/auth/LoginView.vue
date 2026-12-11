<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import LoginForm from '@modules/auth/lib/components/LoginForm.vue'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { safeRedirect } from '@modules/auth/lib/safeRedirect'
import { isApiError } from '@shared/api/errors/apiError'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useNotify } from '@shared/composables/useNotify'

import type { LoginInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const auth = useAuth()
const notifier = useNotify()
const route = useRoute()
const router = useRouter()

const submitting = ref(false)
/** Lỗi hiển thị tại form; lỗi khác (mạng, 5xx) đi qua toast. */
const formError = ref<'invalidCredentials' | null>(null)

async function onSubmit(credentials: LoginInput) {
  submitting.value = true
  formError.value = null
  try {
    await auth.login(credentials)
    await router.push(safeRedirect(route.query.redirect))
  } catch (err) {
    // 401 gồm cả sai mật khẩu và Tài khoản Khách hàng ở bề mặt back-office (BR-AUTH-08): một thông báo chung.
    if (isApiError(err) && err.status === 401) formError.value = 'invalidCredentials'
    else notifier.error(err)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="auth-enter space-y-6">
    <PageHeader :title="t('auth.login.title')" :description="t('auth.login.subtitle')" />

    <UAlert
      v-if="formError"
      role="alert"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t(`auth.login.${formError}`)"
    />

    <LoginForm :submitting="submitting" @submit="onSubmit" />
  </div>
</template>

<style scoped>
@keyframes auth-enter {
  from {
    opacity: 0;
    translate: 0 12px;
  }
}
.auth-enter {
  animation: auth-enter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .auth-enter {
    animation: none;
  }
}
</style>
