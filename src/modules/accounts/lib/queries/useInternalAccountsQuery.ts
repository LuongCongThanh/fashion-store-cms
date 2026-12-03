import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useAccountsApi } from '@modules/accounts/lib/api/accounts.api'

import type { InternalAccount } from '@modules/accounts/lib/api/accounts.api'
import type {
  CreateInternalAccountInput,
  InternalAccountListParams,
  RenameInternalAccountInput,
} from '@modules/accounts/lib/schemas/internalAccount.schema'

const KEY = 'internal-accounts'

export function useInternalAccountsQuery(params: MaybeRefOrGetter<InternalAccountListParams>) {
  const api = useAccountsApi()
  return useQuery({
    queryKey: computed(() => [KEY, toValue(params)]),
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}

export function useInternalAccountQuery(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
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
  const api = useAccountsApi()
  return useAccountMutation((input: CreateInternalAccountInput) => api.create(input))
}

export function useRenameInternalAccountMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useAccountMutation((input: RenameInternalAccountInput) => api.rename(toValue(id), input))
}

export function useSetInternalAccountStatusMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useAccountMutation((status: InternalAccount['status']) =>
    status === 'ACTIVE' ? api.enable(toValue(id)) : api.disable(toValue(id)),
  )
}

/** Gán / gỡ một Vai trò. API trả danh sách Vai trò, không trả tài khoản, nên làm mới chi tiết và danh sách. */
export function useToggleInternalAccountRoleMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: ({ roleId, assigned }: { roleId: string; assigned: boolean }) =>
      assigned ? api.assignRole(toValue(id), roleId) : api.removeRole(toValue(id), roleId),
    onSuccess: () => client.invalidateQueries({ queryKey: [KEY] }),
  })
}
