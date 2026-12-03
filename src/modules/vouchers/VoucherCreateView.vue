<script setup lang="ts">
import { useT } from '@i18n/i18n'
import VoucherForm from '@modules/vouchers/lib/components/common/VoucherForm.vue'
import { useVoucherEditor } from '@modules/vouchers/lib/composables/useVoucherEditor'
import PageHeader from '@shared/components/page/PageHeader.vue'
const editor = useVoucherEditor()
const { t } = useT()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('vouchers.create')" />
    <VoucherForm
      v-model="editor.model.value"
      :errors="editor.errors.value"
      :pending="editor.mutation.isPending.value"
      :editing="false"
      :used="false"
      :readOnly="false"
      @submit="editor.submit"
      @cancel="editor.cancel"
    />
  </div>
</template>
