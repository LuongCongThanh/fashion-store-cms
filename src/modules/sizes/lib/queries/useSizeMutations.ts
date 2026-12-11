import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useSizesApi } from '@modules/sizes/lib/api/sizes.api'

import type { SizeInput } from '@modules/sizes/lib/schemas/size.schema'

/** Mã size không đổi được sau khi tạo; API trả 409 khi mã trùng. */
export function useSaveSizeMutation(id: MaybeRefOrGetter<string>) {
  const api = useSizesApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.sizes.save' },
    mutationFn: (input: SizeInput) => {
      const sizeId = toValue(id)
      if (sizeId) {
        return api.update(sizeId, { name: input.name, sortOrder: input.sortOrder, isHidden: input.isHidden })
      }
      return api.create({
        code: input.code,
        name: input.name,
        sortOrder: input.sortOrder,
        isHidden: input.isHidden,
      })
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['sizes'] }),
  })
}
