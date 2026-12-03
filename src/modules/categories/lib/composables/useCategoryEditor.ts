import { useForm } from 'vee-validate'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { isApiError } from '@integrations/backend/errors/apiError'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useCategoriesQuery } from '@modules/categories/lib/queries/useCategoriesQuery'
import { useCategoryDetailQuery } from '@modules/categories/lib/queries/useCategoryDetailQuery'
import {
  useDeleteCategoryMutation,
  useSaveCategoryMutation,
} from '@modules/categories/lib/queries/useCategoryMutations'
import { categorySchema } from '@modules/categories/lib/schemas/category.schema'
import { categoryParentOptions } from '@modules/categories/lib/schemas/categoryTree'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useHydrateForm } from '@shared/composables/useHydrateForm'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'
import { applyApiErrorToForm } from '@shared/form/applyApiErrorToForm'

import type { CategoryInput } from '@modules/categories/lib/schemas/category.schema'

const INITIAL: CategoryInput = { name: '', description: '', parentId: null, sortOrder: 0, isVisible: true }

export function useCategoryEditor() {
  const notify = useNotify()
  const confirm = useConfirm()
  const route = useRoute()
  const router = useRouter()
  const { t } = useT()
  const { can } = useAuth()
  const id = computed(() => String(route.params.id ?? ''))
  const query = useCategoryDetailQuery(id)
  const categories = useCategoriesQuery()
  const parentOptions = computed(() => categoryParentOptions(categories.data.value ?? [], id.value))
  const mutation = useSaveCategoryMutation(id)
  const removal = useDeleteCategoryMutation()
  const canDelete = computed(() => !!id.value && can('CATALOG_CATEGORY_MANAGE'))
  /** API trả 409 khi còn danh mục con hoặc Sản phẩm: nói rõ lý do thay vì toast lỗi chung. */
  const deleteBlocked = ref(false)
  const { values, errors, setValues, setErrors, resetForm, meta } = useForm({ initialValues: INITIAL })
  const model = computed({
    get: () => values,
    set: (value: CategoryInput) => {
      setValues(value)
    },
  })
  useHydrateForm(
    query.data,
    () => meta.value.dirty,
    (data) => {
      resetForm({
        values: {
          name: data.name,
          description: data.description ?? '',
          parentId: data.parentId,
          sortOrder: data.sortOrder,
          isVisible: data.isVisible,
        },
      })
    },
  )
  useUnsavedGuard(() => meta.value.dirty)
  async function submit() {
    if (!can('CATALOG_CATEGORY_MANAGE') || mutation.isPending.value) return
    if (values.parentId && !parentOptions.value.some((category) => category.id === values.parentId)) {
      setErrors({ parentId: t('categories.invalidParent') })
      return
    }
    const parsed = categorySchema.safeParse(values)
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('auth.validation.required')])),
      )
      return
    }
    setErrors({})
    try {
      await mutation.mutateAsync(parsed.data)
      resetForm({ values: parsed.data })
      await router.push('/categories')
    } catch (error) {
      if (isApiError(error) && error.status === 409) setErrors({ name: t('categories.nameTaken') })
      else if (!applyApiErrorToForm(error, setErrors)) notify.error(error)
    }
  }
  async function remove() {
    if (!canDelete.value || removal.isPending.value) return
    const accepted = await confirm({
      title: t('categories.deleteTitle', { name: values.name }),
      description: t('categories.deleteDescription'),
      confirmLabel: t('common.delete'),
      color: 'error',
    })
    if (!accepted) return
    deleteBlocked.value = false
    try {
      await removal.mutateAsync(id.value)
      resetForm({ values })
      await router.push('/categories')
    } catch (error) {
      if (isApiError(error) && error.status === 409) deleteBlocked.value = true
      else notify.error(error)
    }
  }
  return {
    deleteBlocked,
    parentOptions,
    model,
    errors,
    query,
    categories,
    mutation,
    removal,
    canDelete,
    submit,
    remove,
    id,
    cancel: () => router.push('/categories'),
  }
}
