import { computed, reactive, ref, toValue, watch } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { isApiError } from '@integrations/backend/errors/apiError'
import { useColorsQuery } from '@modules/colors/lib/queries/useColorsQuery'
import { useCreateVariantMutation, useUpdateVariantMutation } from '@modules/products/lib/queries/useVariantMutations'
import { suggestSku, variantSchema } from '@modules/products/lib/schemas/product.schema'
import { useSizesQuery } from '@modules/sizes/lib/queries/useSizesQuery'
import { useNotify } from '@shared/composables/useNotify'

import type { ProductDetail, ProductVariant } from '@integrations/backend/endpoints/products.api'
import type { VariantInput } from '@modules/products/lib/schemas/product.schema'

/**
 * Biến thể của một Sản phẩm: thêm từng Biến thể (size × màu, SKU gợi ý từ
 * slug), đổi giá, ngừng bán / bán lại. Mỗi thao tác là một lệnh API.
 */
export function useProductVariants(id: MaybeRefOrGetter<string>, product: MaybeRefOrGetter<ProductDetail | undefined>) {
  const notify = useNotify()
  const { t } = useT()
  const sizes = useSizesQuery()
  const colors = useColorsQuery()
  const create = useCreateVariantMutation(id)
  const update = useUpdateVariantMutation(id)
  const draft = reactive<VariantInput>({ sizeId: '', colorId: '', sku: '', price: 0 })
  const errors = ref<Partial<Record<keyof VariantInput, string>>>({})
  /** Người dùng tự gõ SKU thì không ghi đè bằng gợi ý nữa. */
  const skuTouched = ref(false)
  /** Giá đang sửa theo id Biến thể; bằng giá hiện tại nghĩa là không có gì để lưu. */
  const prices = reactive<Record<string, number>>({})
  /** Lỗi khi lưu giá theo id Biến thể, ví dụ hạ dưới Giá khuyến mãi (BR-PRC-05). */
  const priceErrors = reactive<Record<string, string>>({})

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

  async function add() {
    if (create.isPending.value) return
    const parsed = variantSchema.safeParse(draft)
    const next: Partial<Record<keyof VariantInput, string>> = {}
    if (!parsed.success)
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof VariantInput] = t('products.variantInvalid')
    if (taken.value.has(`${draft.sizeId}:${draft.colorId}`)) next.colorId = t('products.variantExists')
    errors.value = next
    if (!parsed.success || Object.keys(next).length) return
    try {
      await create.mutateAsync(parsed.data)
      Object.assign(draft, { sizeId: '', sku: '' })
      skuTouched.value = false
    } catch (error) {
      if (isApiError(error) && error.status === 409) errors.value = { sku: t('products.skuTaken') }
      else notify.error(error)
    }
  }

  async function savePrice(variant: ProductVariant) {
    const price = prices[variant.id]
    if (price === undefined || price === variant.price) return
    if (!Number.isInteger(price) || price < 1) return
    try {
      await update.mutateAsync({ variantId: variant.id, price })
      Reflect.deleteProperty(priceErrors, variant.id)
    } catch (error) {
      if (isApiError(error) && error.status === 409) priceErrors[variant.id] = t('salePrices.priceBelowSale')
      else notify.error(error)
    }
  }

  function setArchived(variant: ProductVariant, archived: boolean) {
    update.mutate(
      { variantId: variant.id, archived },
      {
        onError: (error) => {
          notify.error(error)
        },
      },
    )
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
