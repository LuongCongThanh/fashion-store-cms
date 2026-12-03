import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useRolesApi } from '@integrations/backend/endpoints/roles.api'

import type { RoleListParams } from '@modules/roles/lib/schemas/role.schema'

/** Danh sách Vai trò có phân trang; public entry cho accounts. */
export function useRolesQuery(params: MaybeRefOrGetter<RoleListParams>) {
  const api = useRolesApi()
  return useQuery({
    queryKey: computed(() => ['roles', toValue(params)]),
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}
