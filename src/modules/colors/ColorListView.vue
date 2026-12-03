<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import ColorTable from '@modules/colors/lib/components/ColorTable.vue'
import { useColorsQuery } from '@modules/colors/lib/queries/useColorsQuery'
import PageHeader from '@shared/components/page/PageHeader.vue'
const { t } = useT()
const { can } = useAuth()
const query = useColorsQuery()
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('colors.title')" :description="t('colors.description')">
      <template #actions>
        <UButton v-if="can('CATALOG_PRODUCT_OPTION_MANAGE')" to="/colors/new">{{ t('common.create') }}</UButton>
      </template>
    </PageHeader>
    <ColorTable
      :data="query.data.value ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      :canWrite="can('CATALOG_PRODUCT_OPTION_MANAGE')"
      @retry="query.refetch()"
    />
  </div>
</template>
