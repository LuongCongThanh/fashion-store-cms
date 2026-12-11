<script setup lang="ts">
import UAlert from '@nuxt/ui/components/Alert.vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import LoginForm from '@modules/auth/lib/components/LoginForm.vue'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useLoginMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { safeRedirect } from '@modules/auth/lib/safeRedirect'
import PageHeader from '@shared/components/page/PageHeader.vue'
import { useApiErrors } from '@shared/composables/useApiErrors'

import type { LoginInput } from '@modules/auth/lib/schemas/login.schema'

const { t } = useT()
const route = useRoute()
const router = useRouter()
const login = useLoginMutation(useAuth().login)
/** Thông báo tại form do mutation khai báo (ADR 0006); lỗi khác đã toast chung. */
const { formError } = useApiErrors(login)

function onSubmit(credentials: LoginInput) {
  login.mutate(credentials, {
    onSuccess: () => {
      void router.push(safeRedirect(route.query.redirect))
    },
  })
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
      :title="formError"
    />

    <LoginForm :submitting="login.isPending.value" @submit="onSubmit" />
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
