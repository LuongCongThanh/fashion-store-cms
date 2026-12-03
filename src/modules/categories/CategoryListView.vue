<script setup lang="ts">
import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import CategoryTree from '@modules/categories/lib/components/CategoryTree.vue'
import CategoryTreeToolbar from '@modules/categories/lib/components/CategoryTreeToolbar.vue'
import { useCategoriesQuery } from '@modules/categories/lib/queries/useCategoriesQuery'
import { useMoveCategoryMutation } from '@modules/categories/lib/queries/useCategoryMutations'
import EmptyState from '@shared/components/feedback/EmptyState.vue'
import ErrorState from '@shared/components/feedback/ErrorState.vue'
import LoadingState from '@shared/components/feedback/LoadingState.vue'
import PageHeader from '@shared/components/page/PageHeader.vue'
const { t } = useT()
const { can } = useAuth()
const query = useCategoriesQuery()
const mutation = useMoveCategoryMutation()
function move(id: string, parentId: string | null) {
  if (can('CATALOG_CATEGORY_MANAGE')) mutation.mutate({ id, parentId })
}
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('products.category')">
      <template #actions>
        <CategoryTreeToolbar :canWrite="can('CATALOG_CATEGORY_MANAGE')" />
      </template>
    </PageHeader>
    <LoadingState v-if="query.isPending.value" />
    <ErrorState v-else-if="query.isError.value" :error="query.error.value" @retry="query.refetch()" />
    <CategoryTree
      v-else-if="query.data.value?.length"
      :items="query.data.value"
      :canWrite="can('CATALOG_CATEGORY_MANAGE')"
      :pending="mutation.isPending.value"
      @move="move"
    />
    <EmptyState v-else :title="t('common.empty')" />
  </div>
</template>
