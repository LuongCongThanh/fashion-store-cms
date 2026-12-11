import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed } from 'vue'

import { useHttpClient } from '@shared/api/client/httpClient'

import type { StoreSettingsInput } from '@modules/settings/lib/schemas/settings.schema'
export function useStoreSettingsQuery() {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['settings', 'store']),
    meta: { errorContext: 'errorContext.settings.store' },
    queryFn: ({ signal }) => http.get('/settings/store', { signal }) as Promise<StoreSettingsInput>,
  })
}
export function useSaveStoreSettingsMutation() {
  const http = useHttpClient()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.settings.saveStore' },
    mutationFn: (input: StoreSettingsInput) => http.put('/settings/store', input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['settings'] }),
  })
}
