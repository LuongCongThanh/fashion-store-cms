import { computed, reactive, ref, toValue, watch } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { useColorsQuery } from '@modules/colors/lib/queries/useColorsQuery'
import { useCreateVariantMutation, useUpdateVariantMutation } from '@modules/products/lib/queries/useVariantMutations'
import { suggestSku, variantSchema } from '@modules/products/lib/schemas/product.schema'
import { useSizesQuery } from '@modules/sizes/lib/queries/useSizesQuery'
import { useApiErrors } from '@shared/composables/useApiErrors'

import type { ProductDetail, ProductVariant } from '@modules/products/lib/api/products.api'
import type { VariantInput } from '@modules/products/lib/schemas/product.schema'

/**
 * Biến thể của một Sản phẩm: thêm từng Biến thể (size × màu, SKU gợi ý từ
 * slug), đổi giá, ngừng bán / bán lại. Mỗi thao tác là một lệnh API.
 */
export function useProductVariants(id: MaybeRefOrGetter<string>, product: MaybeRefOrGetter<ProductDetail | undefined>) {
  const { t } = useT()
  const sizes = useSizesQuery()
  const colors = useColorsQuery()
  const create = useCreateVariantMutation(id)
  const update = useUpdateVariantMutation(id)
  const createErrors = useApiErrors(create)
  const updateErrors = useApiErrors(update)
  const draft = reactive<VariantInput>({ sizeId: '', colorId: '', sku: '', price: 0 })
  /** Lỗi validate phía client; lỗi API (SKU trùng) do mutation khai báo. */
  const formErrors = ref<Partial<Record<keyof VariantInput, string>>>({})
  const errors = computed<Partial<Record<keyof VariantInput, string>>>(() => ({
    ...formErrors.value,
    ...createErrors.fieldErrors.value,
  }))
  /** Người dùng tự gõ SKU thì không ghi đè bằng gợi ý nữa. */
  const skuTouched = ref(false)
  /** Giá đang sửa theo id Biến thể; bằng giá hiện tại nghĩa là không có gì để lưu. */
  const prices = reactive<Record<string, number>>({})
  /** Lỗi khi lưu giá, gắn vào Biến thể của lần lưu gần nhất (ví dụ hạ dưới Giá khuyến mãi, BR-PRC-05). */
  const priceErrors = computed<Record<string, string>>(() => {
    const message = updateErrors.fieldErrors.value.price
    const variantId = update.variables.value?.variantId
    return message && variantId ? { [variantId]: message } : {}
  })

  const selectableSizes = computed(() => (sizes.data.value ?? []).filter((size) => !size.isHidden))
  const selectableColors = computed(() => (colors.data.value ?? []).filter((color) => !color.isHidden))
  const taken = computed(
    () => new Set((toValue(product)?.variants ?? []).map((variant) => `${variant.size.id}:${variant.color.id}`)),
  )

  watch(
    () => [draft.sizeId, draft.colorId, toValue(product)?.slug] as const,
    ([sizeId, colorId, slug]) => {
      if (skuTouched.value) return
      const size = selectableSizes.value.find((item) => item.id === sizeId)
      const color = selectableColors.value.find((item) => item.id === colorId)
      draft.sku = size && color && slug ? suggestSku(slug, color.code, size.code) : ''
    },
  )

  function setSku(value: string) {
    skuTouched.value = true
    draft.sku = value.toUpperCase()
  }

  function add() {
    if (create.isPending.value) return
    // Lỗi API của lần thêm trước không còn đúng cho dữ liệu đang nhập.
    create.reset()
    const parsed = variantSchema.safeParse(draft)
    const next: Partial<Record<keyof VariantInput, string>> = {}
    if (!parsed.success)
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof VariantInput] = t('products.variantInvalid')
    if (taken.value.has(`${draft.sizeId}:${draft.colorId}`)) next.colorId = t('products.variantExists')
    formErrors.value = next
    if (!parsed.success || Object.keys(next).length) return
    create.mutate(parsed.data, {
      onSuccess: () => {
        Object.assign(draft, { sizeId: '', sku: '' })
        skuTouched.value = false
      },
    })
  }

  function savePrice(variant: ProductVariant) {
    const price = prices[variant.id]
    if (price === undefined || price === variant.price) return
    if (!Number.isInteger(price) || price < 1) return
    update.mutate({ variantId: variant.id, price })
  }

  function setArchived(variant: ProductVariant, archived: boolean) {
    update.mutate({ variantId: variant.id, archived })
  }

  return {
    sizes,
    colors,
    selectableSizes,
    selectableColors,
    draft,
    errors,
    prices,
    priceErrors,
    create,
    update,
    add,
    setSku,
    savePrice,
    setArchived,
  }
}
