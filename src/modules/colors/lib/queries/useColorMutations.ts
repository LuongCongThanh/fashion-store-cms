import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductOptionsApi } from '@integrations/backend/endpoints/productOptions.api'

import type { ColorInput } from '@modules/colors/lib/schemas/color.schema'

/** Mã màu không đổi được sau khi tạo; API trả 409 khi mã trùng. */
export function useSaveColorMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductOptionsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (input: ColorInput) => {
      const colorId = toValue(id)
      if (colorId) return api.updateColor(colorId, { name: input.name, hex: input.hex, isHidden: input.isHidden })
      return api.createColor({ code: input.code, name: input.name, hex: input.hex, isHidden: input.isHidden })
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['colors'] }),
  })
}
