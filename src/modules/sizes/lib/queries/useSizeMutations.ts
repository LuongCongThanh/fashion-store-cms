import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductOptionsApi } from '@integrations/backend/endpoints/productOptions.api'

import type { SizeInput } from '@modules/sizes/lib/schemas/size.schema'

/** Mã size không đổi được sau khi tạo; API trả 409 khi mã trùng. */
export function useSaveSizeMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductOptionsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (input: SizeInput) => {
      const sizeId = toValue(id)
      if (sizeId) {
        return api.updateSize(sizeId, { name: input.name, sortOrder: input.sortOrder, isHidden: input.isHidden })
      }
      return api.createSize({
        code: input.code,
        name: input.name,
        sortOrder: input.sortOrder,
        isHidden: input.isHidden,
      })
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['sizes'] }),
  })
}
