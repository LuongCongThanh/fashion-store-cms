<script setup lang="ts">
import USlideover from '@nuxt/ui/components/Slideover.vue'
import { useRoute, useRouter } from 'vue-router'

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
import { useFormat } from '@shared/formatting/format'

import type { CategoryPatch } from '@modules/categories/lib/schemas/categoryTree'
const route = useRoute()
const router = useRouter()
const format = useFormat()
const { t } = useT()
const { can } = useAuth()
const query = useCategoriesQuery()
const mutation = useMoveCategoryMutation()
function move(patches: CategoryPatch[]) {
  if (can('CATALOG_CATEGORY_MANAGE')) mutation.mutate(patches)
}
</script>

<template>
  <div class="-mx-4 -mt-4 space-y-4 lg:-mx-6 lg:-mt-6">
    <PageHeader
      class="flex-wrap items-center max-sm:[&_h1]:text-lg"
      :title="
        query.data.value
          ? t('products.category') + ' · ' + format.number(query.data.value.length)
          : t('products.category')
      "
    >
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
      :failed="mutation.isError.value"
      @move="move"
    />
    <EmptyState v-else :title="t('common.empty')" />
    <USlideover
      v-if="route.name === 'categories.create' || route.name === 'categories.edit'"
      :open="true"
      :title="route.name === 'categories.create' ? t('catalog.addCategory') : t('catalog.editCategory')"
      :ui="{ content: 'sm:max-w-lg' }"
      @update:open="!$event && router.push('/categories')"
    >
      <template #body><RouterView /></template>
    </USlideover>
  </div>
</template>
