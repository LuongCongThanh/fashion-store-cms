<script setup lang="ts">
import CategoryForm from '@modules/categories/lib/components/common/CategoryForm.vue'
import { useCategoryEditor } from '@modules/categories/lib/composables/useCategoryEditor'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
const editor = useCategoryEditor()
</script>

<template>
  <div class="space-y-4">
    <LoadingState v-if="editor.id.value && editor.query.isPending.value" />
    <ErrorState
      v-else-if="editor.query.isError.value"
      :error="editor.query.error.value"
      @retry="editor.query.refetch()"
    />
    <ErrorState
      v-else-if="editor.categories.isError.value"
      :error="editor.categories.error.value"
      @retry="editor.categories.refetch()"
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
