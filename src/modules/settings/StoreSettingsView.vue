<script setup lang="ts">
import { useT } from '@i18n/i18n'
import StoreSettingsForm from '@modules/settings/lib/components/StoreSettingsForm.vue'
import { useStoreSettingsEditor } from '@modules/settings/lib/composables/useStoreSettingsEditor'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
const { t } = useT()
const editor = useStoreSettingsEditor()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('settings.store')" />
    <LoadingState v-if="editor.query.isPending.value" />
    <ErrorState
      v-else-if="editor.query.isError.value"
      :error="editor.query.error.value"
      @retry="editor.query.refetch()"
    />
    <StoreSettingsForm
      v-else
      v-model="editor.model.value"
      :errors="editor.errors.value"
      :pending="editor.mutation.isPending.value"
      :canWrite="editor.canWrite.value"
      @submit="editor.submit"
      @cancel="editor.cancel"
    />
  </div>
</template>
