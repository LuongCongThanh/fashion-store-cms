import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useCategoriesQuery } from '@modules/categories/lib/queries/useCategoriesQuery'
import { useCreateProductMutation } from '@modules/products/lib/queries/useProductMutations'
import { productInfoSchema } from '@modules/products/lib/schemas/product.schema'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'
import { applyApiErrorToForm } from '@shared/form/applyApiErrorToForm'

import type { ProductInfoInput } from '@modules/products/lib/schemas/product.schema'

export const EMPTY_PRODUCT_INFO: ProductInfoInput = {
  name: '',
  description: '',
  categoryId: '',
  weightGrams: 200,
  gender: 'UNISEX',
}

/** Tạo Sản phẩm (DRAFT) với thông tin cơ bản rồi chuyển sang trang sửa để thêm Biến thể và ảnh. */
export function useProductCreate() {
  const notify = useNotify()
  const router = useRouter()
  const { t } = useT()
  const { can } = useAuth()
  const categories = useCategoriesQuery()
  const mutation = useCreateProductMutation()
  const { values, errors, setValues, setErrors, resetForm, meta } = useForm({ initialValues: EMPTY_PRODUCT_INFO })
  const model = computed({
    get: () => values,
    set: (value: ProductInfoInput) => {
      setValues(value)
    },
  })
  useUnsavedGuard(() => meta.value.dirty)
  async function submit() {
    if (!can('CATALOG_PRODUCT_MANAGE') || mutation.isPending.value) return
    // setErrors({}) của vee-validate không xoá lỗi cũ: đặt từng field về undefined để summary và lỗi field ẩn khi đã sửa.
    setErrors(Object.fromEntries(Object.keys(errors.value).map((field) => [field, undefined])))
    const parsed = productInfoSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('auth.validation.required')])),
      )
      return
    }
    try {
      const product = await mutation.mutateAsync(parsed.data)
      resetForm({ values: parsed.data })
      await router.push(`/products/${encodeURIComponent(product.id)}/edit`)
    } catch (error) {
      if (!applyApiErrorToForm(error, setErrors)) notify.error(error)
    }
  }
  return { model, errors, categories, mutation, submit, cancel: () => router.push('/products') }
}
