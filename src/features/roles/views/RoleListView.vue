<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'

import { useRolesQuery } from '@features/roles/api/Roles.api'
import RoleTable from '@features/roles/components/RoleTable.vue'
import { roleListSchema } from '@features/roles/schemas/Role.schema'
import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/composables/useAuth'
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
