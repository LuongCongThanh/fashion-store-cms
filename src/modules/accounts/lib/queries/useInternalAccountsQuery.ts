import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useRolesApi } from '@integrations/backend/endpoints/roles.api'
import { useStaffApi } from '@integrations/backend/endpoints/staff.api'

import type { InternalAccount } from '@integrations/backend/endpoints/staff.api'
import type {
  CreateInternalAccountInput,
  InternalAccountListParams,
  RenameInternalAccountInput,
} from '@modules/accounts/lib/schemas/internalAccount.schema'

const KEY = 'internal-accounts'

export function useInternalAccountsQuery(params: MaybeRefOrGetter<InternalAccountListParams>) {
  const api = useStaffApi()
  return useQuery({
    queryKey: computed(() => [KEY, toValue(params)]),
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}

export function useInternalAccountQuery(id: MaybeRefOrGetter<string>) {
  const api = useStaffApi()
  return useQuery({
    queryKey: computed(() => [KEY, 'detail', toValue(id)]),
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}

/** Mọi thay đổi trả lại tài khoản mới nhất: ghi thẳng vào cache chi tiết, làm mới danh sách. */
function useAccountMutation<TInput>(fn: (input: TInput) => Promise<InternalAccount>) {
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: fn,
    onSuccess: async (account) => {
      client.setQueryData([KEY, 'detail', account.id], account)
      await client.invalidateQueries({ queryKey: [KEY] })
    },
  })
}

export function useCreateInternalAccountMutation() {
  const api = useStaffApi()
  return useAccountMutation((input: CreateInternalAccountInput) => api.create(input))
}

export function useRenameInternalAccountMutation(id: MaybeRefOrGetter<string>) {
  const api = useStaffApi()
  return useAccountMutation((input: RenameInternalAccountInput) => api.rename(toValue(id), input))
}

export function useSetInternalAccountStatusMutation(id: MaybeRefOrGetter<string>) {
  const api = useStaffApi()
  return useAccountMutation((status: InternalAccount['status']) =>
    status === 'ACTIVE' ? api.enable(toValue(id)) : api.disable(toValue(id)),
  )
}

/** Gán / gỡ một Vai trò. API trả danh sách Vai trò, không trả tài khoản, nên làm mới chi tiết và danh sách. */
export function useToggleInternalAccountRoleMutation(id: MaybeRefOrGetter<string>) {
  const api = useRolesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: ({ roleId, assigned }: { roleId: string; assigned: boolean }) =>
      assigned ? api.assignToAccount(toValue(id), roleId) : api.removeFromAccount(toValue(id), roleId),
    onSuccess: () => client.invalidateQueries({ queryKey: [KEY] }),
  })
}
