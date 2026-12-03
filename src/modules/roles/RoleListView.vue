<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import RoleTable from '@modules/roles/lib/components/RoleTable.vue'
import { useRolesQuery } from '@modules/roles/lib/queries/useRolesQuery'
import { roleListSchema } from '@modules/roles/lib/schemas/role.schema'
import PageHeader from '@shared/components/page/PageHeader.vue'
import DataTablePagination from '@shared/components/table/DataTablePagination.vue'
import { useListState } from '@shared/composables/useListState'
const { t } = useT()
const { can } = useAuth()
const { params, setFilter, setPage } = useListState(roleListSchema)
const query = useRolesQuery(params)
</script>

<template>
  <div class="space-y-4">
    <PageHeader :title="t('roles.title')">
      <template #actions>
        <UButton v-if="can('ADMINISTRATION_ROLE_MANAGE')" to="/roles/new">{{ t('common.create') }}</UButton>
      </template>
    </PageHeader>
    <RoleTable
      :data="query.data.value?.data ?? []"
      :loading="query.isPending.value"
      :error="query.error.value"
      @retry="query.refetch()"
    />
    <DataTablePagination
      v-if="!query.isPending.value && !query.isError.value && query.data.value?.meta"
      :meta="query.data.value?.meta"
      @page="setPage"
      @pageSize="setFilter('pageSize', $event)"
    />
  </div>
</template>
