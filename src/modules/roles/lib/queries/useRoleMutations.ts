import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useRolesApi } from '@integrations/backend/endpoints/roles.api'

import type { RoleInput } from '@modules/roles/lib/schemas/role.schema'

/** Vai trò hệ thống không đổi tên được: khi sửa chỉ gửi Quyền và mô tả. */
export function useSaveRoleMutation(id: MaybeRefOrGetter<string>, isSystem: MaybeRefOrGetter<boolean>) {
  const api = useRolesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (input: RoleInput) => {
      const roleId = toValue(id)
      if (!roleId) {
        return api.create({
          name: input.name,
          description: input.description || undefined,
          permissions: input.permissions,
        })
      }
      return api.update(
        roleId,
        toValue(isSystem)
          ? { description: input.description, permissions: input.permissions }
          : { name: input.name, description: input.description, permissions: input.permissions },
      )
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['roles'] }),
  })
}

export function useDeleteRoleMutation() {
  const api = useRolesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (id: string) => api.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['roles'] }),
  })
}
