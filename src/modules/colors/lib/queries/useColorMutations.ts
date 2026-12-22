import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useColorsApi } from '@modules/colors/lib/api/colors.api'

import type { ColorInput } from '@modules/colors/lib/schemas/color.schema'

/** Mã màu không đổi được sau khi tạo; API trả 409 khi mã trùng. */
export function useSaveColorMutation(id: MaybeRefOrGetter<string>) {
  const api = useColorsApi()
  const client = useQueryClient()
  return useMutation(() => {
    const colorId = toValue(id)
    return {
      meta: {
        errorContext: 'errorContext.colors.save',
        errors: colorId ? undefined : { 409: { field: 'code', message: 'colors.codeTaken' } },
      },
      mutationFn: (input: ColorInput) => {
        if (colorId) return api.update(colorId, { name: input.name, hex: input.hex, isHidden: input.isHidden })
        return api.create({ code: input.code, name: input.name, hex: input.hex, isHidden: input.isHidden })
      },
      onSuccess: () => client.invalidateQueries({ queryKey: ['colors'] }),
    }
  })
}
