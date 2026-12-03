<script setup lang="ts">
import { useT } from '@i18n/i18n'
import CategoryForm from '@modules/categories/lib/components/common/CategoryForm.vue'
import { useCategoryEditor } from '@modules/categories/lib/composables/useCategoryEditor'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
const editor = useCategoryEditor()
const { t } = useT()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('products.category')" />
    <LoadingState v-if="editor.id.value && editor.query.isPending.value" />
    <ErrorState
      v-else-if="editor.query.isError.value"
      :error="editor.query.error.value"
      @retry="editor.query.refetch()"
    />
    <CategoryForm
      v-else
      v-model="editor.model.value"
      :errors="editor.errors.value"
      :pending="editor.mutation.isPending.value"
      :categories="editor.parentOptions.value"
      @submit="editor.submit"
      @cancel="editor.cancel"
    />
  </div>
</template>
