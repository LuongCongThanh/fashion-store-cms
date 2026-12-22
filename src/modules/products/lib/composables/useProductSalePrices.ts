import { computed, reactive, ref, toValue, watch } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import {
  useCreateSalePriceMutation,
  useDeleteSalePriceMutation,
  useEndSalePriceMutation,
  useUpdateSalePriceMutation,
} from '@modules/products/lib/queries/useSalePriceMutations'
import { useSalePricesQuery } from '@modules/products/lib/queries/useSalePricesQuery'
import { discountPercent, salePriceFormSchema } from '@modules/products/lib/schemas/salePrice.schema'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useNotify } from '@shared/composables/useNotify'
import { isoToLocal, localToIso } from '@shared/formatting/dateTimeLocal'

import type { ProductDetail } from '@modules/products/lib/api/products.api'
import type { SalePrice } from '@modules/products/lib/api/salePrices.api'
import type { SalePriceFormInput } from '@modules/products/lib/schemas/salePrice.schema'
import type { SalePriceEdit, SalePriceFormErrors, SalePriceRow } from '@modules/products/lib/types/salePriceView.types'

/**
 * Khối Giá khuyến mãi trên trang sửa Sản phẩm (US-804). Đặt cho một, vài hoặc mọi Biến thể đang bán,
 * theo số tiền hoặc % giảm; sửa / kết thúc / xoá theo trạng thái (BR-PRC-06).
 */
export function useProductSalePrices(
  productId: MaybeRefOrGetter<string>,
  product: MaybeRefOrGetter<ProductDetail | undefined>,
) {
  const { can } = useAuth()
  const { t } = useT()
  const notify = useNotify()
  const confirm = useConfirm()
  const canView = computed(() => can('PRICING_SALE_PRICE_VIEW'))
  const canWrite = computed(() => can('PRICING_SALE_PRICE_MANAGE'))
  const query = useSalePricesQuery(productId, canView)
  const create = useCreateSalePriceMutation(productId)
  const update = useUpdateSalePriceMutation(productId)
  const end = useEndSalePriceMutation(productId)
  const remove = useDeleteSalePriceMutation(productId)

  const activeVariants = computed(() => (toValue(product)?.variants ?? []).filter((v) => v.status === 'ACTIVE'))
  const form = reactive<SalePriceFormInput>({ variantIds: [], mode: 'percent', amount: 10, startsAt: '', endsAt: '' })
  const createErrors = useApiErrors(create)
  const updateErrors = useApiErrors(update)
  /** Lỗi validate phía client; lỗi API của form do mutation khai báo (409/400). */
  const formErrors = ref<SalePriceFormErrors>({})
  const errors = computed<SalePriceFormErrors>(() =>
    createErrors.formError.value ? { ...formErrors.value, form: createErrors.formError.value } : formErrors.value,
  )
  const editing = ref<SalePriceEdit | null>(null)
  const editError = computed(() => updateErrors.formError.value)

  // Mặc định chọn mọi Biến thể đang bán ("toàn bộ Biến thể", US-804 AC1).
  watch(
    () => activeVariants.value.map((v) => v.id).join(','),
    () => {
      form.variantIds = activeVariants.value.map((v) => v.id)
    },
    { immediate: true },
  )

  const rows = computed<SalePriceRow[]>(() => {
    const variants = new Map((toValue(product)?.variants ?? []).map((v) => [v.id, v]))
    return (query.data.value ?? []).map((sale) => {
      const variant = variants.get(sale.variantId)
      return { sale, variant, discount: variant ? discountPercent(variant.price, sale.price) : null }
    })
  })

  function submit() {
    if (create.isPending.value) return
    // Lỗi API của lần đặt trước không còn đúng cho dữ liệu đang nhập.
    create.reset()
    const parsed = salePriceFormSchema.safeParse(form)
    const next: SalePriceFormErrors = {}
    if (!parsed.success)
      for (const issue of parsed.error.issues)
        next[issue.path[0] as keyof SalePriceFormInput] = t(
          issue.message === 'percent'
            ? 'salePrices.invalid.percent'
            : issue.message === 'after'
              ? 'salePrices.invalid.after'
              : 'salePrices.invalid.required',
        )
    formErrors.value = next
    if (!parsed.success) return
    const { variantIds, mode, amount, startsAt, endsAt } = parsed.data
    create.mutate(
      {
        variantIds,
        ...(mode === 'price' ? { price: amount } : { percentOff: amount }),
        ...(startsAt ? { startsAt: localToIso(startsAt) } : {}),
        endsAt: localToIso(endsAt),
      },
      {
        onSuccess: () => {
          Object.assign(form, { startsAt: '', endsAt: '' })
          notify.success('salePrices.created')
        },
      },
    )
  }

  function startEdit(sale: SalePrice) {
    update.reset()
    editing.value = {
      id: sale.id,
      price: sale.price,
      startsAt: isoToLocal(sale.startsAt),
      endsAt: isoToLocal(sale.endsAt),
    }
  }

  function saveEdit(sale: SalePrice) {
    const draft = editing.value
    if (!draft || update.isPending.value) return
    update.mutate(
      sale.status === 'ACTIVE'
        ? { id: sale.id, endsAt: localToIso(draft.endsAt) }
        : { id: sale.id, price: draft.price, startsAt: localToIso(draft.startsAt), endsAt: localToIso(draft.endsAt) },
      {
        onSuccess: () => {
          editing.value = null
        },
      },
    )
  }

  function cancelEdit() {
    update.reset()
    editing.value = null
  }

  async function endNow(row: SalePriceRow) {
    const accepted = await confirm({
      title: t('salePrices.endTitle', { sku: row.variant?.sku ?? '' }),
      description: t('salePrices.endDescription'),
      confirmLabel: t('salePrices.endNow'),
      color: 'error',
    })
    if (accepted) end.mutate(row.sale.id)
  }

  async function removeUpcoming(row: SalePriceRow) {
    const accepted = await confirm({
      title: t('salePrices.deleteTitle', { sku: row.variant?.sku ?? '' }),
      description: t('salePrices.deleteDescription'),
      confirmLabel: t('common.delete'),
      color: 'error',
    })
    if (accepted) remove.mutate(row.sale.id)
  }

  return {
    canView,
    canWrite,
    query,
    activeVariants,
    form,
    errors,
    rows,
    editing,
    editError,
    create,
    update,
    submit,
    startEdit,
    saveEdit,
    cancelEdit,
    endNow,
    removeUpcoming,
  }
}
