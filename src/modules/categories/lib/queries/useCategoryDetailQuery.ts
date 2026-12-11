import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'
import { categoryKeys } from '@modules/categories/lib/queries/categoryKeys'

export function useCategoryDetailQuery(id: MaybeRefOrGetter<string>) {
  const api = useCategoriesApi()
  return useQuery({
    queryKey: computed(() => categoryKeys.detail(toValue(id))),
    meta: { errorContext: 'errorContext.categories.detail' },
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}
