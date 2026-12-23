<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'

import { useT } from '@i18n/i18n'
import InternalAccountStatusBadge from '@modules/accounts/lib/components/InternalAccountStatusBadge.vue'
import { useInternalAccountEditor } from '@modules/accounts/lib/composables/useInternalAccountEditor'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import FormSection from '@shared/components/form/FormSection.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
const editor = useInternalAccountEditor()
const { t } = useT()
function retry() {
  void editor.query.refetch()
}
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="editor.query.data.value?.name ?? editor.query.data.value?.email ?? t('internalAccounts.title')">
      <template v-if="editor.canWrite.value && editor.query.data.value" #actions>
        <div class="flex flex-wrap items-center justify-end gap-2">
          <UButton
            v-if="editor.query.data.value.status === 'PENDING'"
            color="neutral"
            variant="outline"
            icon="i-lucide-mail"
            :loading="editor.resend.isPending.value"
            @click="editor.resendInvitation"
          >
            {{ t('internalAccounts.resendInvitation') }}
          </UButton>
          <UButton
            v-if="editor.query.data.value.status !== 'DISABLED'"
            color="error"
            variant="outline"
            icon="i-lucide-user-x"
            :loading="editor.status.isPending.value"
            @click="editor.setStatus('DISABLED')"
          >
            {{ t('internalAccounts.disable') }}
          </UButton>
          <UButton
            v-else
            variant="outline"
            icon="i-lucide-user-check"
            :loading="editor.status.isPending.value"
            @click="editor.setStatus('ACTIVE')"
          >
            {{ t('internalAccounts.enable') }}
          </UButton>
        </div>
      </template>
    </PageHeader>
    <LoadingState v-if="editor.query.isPending.value" />
    <ErrorState v-else-if="editor.query.isError.value" :error="editor.query.error.value" @retry="retry" />
    <template v-else-if="editor.query.data.value">
      <FormSection :title="t('internalAccounts.title')">
        <form class="flex flex-wrap items-start gap-3" @submit.prevent="editor.save">
          <UFormField :label="t('common.name')" name="name" :error="editor.errors.value.name">
            <UInput v-model="editor.name.value" name="name" :disabled="!editor.canWrite.value" class="w-full sm:w-72" />
          </UFormField>
          <UFormField :label="t('auth.login.email')" name="email" :error="editor.errors.value.email">
            <UInput
              v-model="editor.email.value"
              name="email"
              type="email"
              autocomplete="off"
              :disabled="!editor.canWrite.value"
              class="w-full sm:w-72"
            />
          </UFormField>
          <UButton
            v-if="editor.canWrite.value"
            type="submit"
            class="sm:mt-6"
            :disabled="!editor.dirty.value"
            :loading="editor.update.isPending.value"
          >
            {{ t('common.save') }}
          </UButton>
        </form>
        <dl class="grid gap-2 text-sm sm:grid-cols-[8rem_1fr]">
          <dt class="text-muted">{{ t('internalAccounts.role') }}</dt>
          <dd>{{ t('internalAccounts.roleStaff') }}</dd>
          <dt class="text-muted">{{ t('common.status') }}</dt>
          <dd><InternalAccountStatusBadge :status="editor.query.data.value.status" /></dd>
        </dl>
      </FormSection>
      <div class="flex justify-end">
        <UButton type="button" color="neutral" variant="outline" @click="editor.back">{{ t('common.back') }}</UButton>
      </div>
    </template>
  </div>
</template>
