import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MutationMeta } from '@tanstack/vue-query'
import type { MaybeRefOrGetter } from 'vue'

import { useAccountsApi } from '@modules/accounts/lib/api/accounts.api'

import type { MessageKey } from '@i18n/i18n'
import type { InternalAccount } from '@modules/accounts/lib/api/accounts.api'
import type {
  CreateInternalAccountInput,
  InternalAccountListParams,
  UpdateInternalAccountInput,
} from '@modules/accounts/lib/schemas/internalAccount.schema'

const KEY = 'internal-accounts'

export function useInternalAccountsQuery(params: MaybeRefOrGetter<InternalAccountListParams>) {
  const api = useAccountsApi()
  return useQuery({
    queryKey: computed(() => [KEY, toValue(params)]),
    meta: { errorContext: 'errorContext.internalAccounts.list' },
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}

export function useInternalAccountQuery(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useQuery({
    queryKey: computed(() => [KEY, 'detail', toValue(id)]),
    meta: { errorContext: 'errorContext.internalAccounts.detail' },
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}

/** Mọi thay đổi trả lại tài khoản mới nhất: ghi thẳng vào cache chi tiết, làm mới danh sách. */
function useAccountMutation<TInput>(
  errorContext: MessageKey,
  fn: (input: TInput) => Promise<InternalAccount>,
  errors?: MutationMeta['errors'],
) {
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext, ...(errors ? { errors } : {}) },
    mutationFn: fn,
    onSuccess: async (account) => {
      client.setQueryData([KEY, 'detail', account.id], account)
      await client.invalidateQueries({ queryKey: [KEY] })
    },
  })
}

export function useCreateInternalAccountMutation() {
  const api = useAccountsApi()
  return useAccountMutation(
    'errorContext.internalAccounts.create',
    (input: CreateInternalAccountInput) => api.create(input),
    { 409: { field: 'email', message: 'internalAccounts.emailTaken' } },
  )
}

export function useUpdateInternalAccountMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useAccountMutation(
    'errorContext.internalAccounts.update',
    (input: UpdateInternalAccountInput) => api.update(toValue(id), input),
    { 409: { field: 'email', message: 'internalAccounts.emailTaken' } },
  )
}

export function useResendInvitationMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useAccountMutation('errorContext.internalAccounts.resendInvitation', () => api.resendInvitation(toValue(id)))
}

export function useSetInternalAccountStatusMutation(id: MaybeRefOrGetter<string>) {
  const api = useAccountsApi()
  return useAccountMutation('errorContext.internalAccounts.status', (status: InternalAccount['status']) =>
    status === 'ACTIVE' ? api.enable(toValue(id)) : api.disable(toValue(id)),
  )
}
