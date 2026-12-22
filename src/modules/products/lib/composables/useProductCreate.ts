import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useCategoriesQuery } from '@modules/categories/lib/queries/useCategoriesQuery'
import { useCreateProductMutation } from '@modules/products/lib/queries/useProductMutations'
import { productInfoSchema } from '@modules/products/lib/schemas/product.schema'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'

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
  function submit() {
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
    mutation.mutate(parsed.data, {
      onSuccess: (product) => {
        resetForm({ values: parsed.data })
        void router.push(`/products/${encodeURIComponent(product.id)}/edit`)
      },
    })
  }
  return { model, errors, categories, mutation, submit, cancel: () => router.push('/products') }
}
