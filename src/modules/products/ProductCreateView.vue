<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import ProductInfoForm from '@modules/products/lib/components/common/ProductInfoForm.vue'
import { useProductCreate } from '@modules/products/lib/composables/useProductCreate'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
const editor = useProductCreate()
const { t } = useT()
</script>

<template>
  <div class="space-y-4">
    <UButton to="/products" icon="i-lucide-arrow-left" variant="link" color="neutral" class="px-0">{{
      t('dashboard.products')
    }}</UButton>
    <PageHeader :title="t('products.createTitle')" :description="t('products.createHint')" />
    <ErrorState
      v-if="editor.categories.isError.value"
      :error="editor.categories.error.value"
      @retry="editor.categories.refetch()"
    />
    <ProductInfoForm
      v-model="editor.model.value"
      :errors="editor.errors.value"
      :pending="editor.mutation.isPending.value"
      :categories="editor.categories.data.value ?? []"
      @submit="editor.submit"
      @cancel="editor.cancel"
    />
  </div>
</template>
