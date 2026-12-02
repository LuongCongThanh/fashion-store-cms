<script setup lang="ts">
import { useT } from '@i18n/i18n'
import ProductInfoForm from '@modules/products/product-editor/components/ProductInfoForm.vue'
import { useProductCreate } from '@modules/products/product-editor/composables/useProductCreate'
import PageHeader from '@shared/components/page/PageHeader.vue'
const editor = useProductCreate()
const { t } = useT()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('products.createTitle')" :description="t('products.createHint')" />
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
