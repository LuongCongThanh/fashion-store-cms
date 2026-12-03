<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import SizeTable from '@modules/sizes/lib/components/SizeTable.vue'
import { useSizesQuery } from '@modules/sizes/lib/queries/useSizesQuery'
import PageHeader from '@shared/components/page/PageHeader.vue'
const { t } = useT()
const { can } = useAuth()
const query = useSizesQuery()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('sizes.title')" :description="t('sizes.description')">
      <template #actions>
        <UButton v-if="can('CATALOG_PRODUCT_OPTION_MANAGE')" to="/sizes/new">{{ t('common.create') }}</UButton>
      </template>
    </PageHeader>
    <SizeTable
      :data="query.data.value ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :canWrite="can('CATALOG_PRODUCT_OPTION_MANAGE')"
      @retry="query.refetch()"
    />
  </div>
</template>
