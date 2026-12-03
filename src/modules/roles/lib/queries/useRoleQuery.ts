import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useRolesApi } from '@modules/roles/lib/api/roles.api'

export function usePermissionGroupsQuery() {
  const api = useRolesApi()
  return useQuery({
    queryKey: ['permissions'],
    queryFn: ({ signal }) => api.permissions(signal),
  })
}

export function useRoleQuery(id: MaybeRefOrGetter<string>) {
  const api = useRolesApi()
  return useQuery({
    queryKey: computed(() => ['roles', 'detail', toValue(id)]),
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}
