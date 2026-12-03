import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { isApiError } from '@integrations/backend/errors/apiError'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useSaveColorMutation } from '@modules/colors/lib/queries/useColorMutations'
import { useColorsQuery } from '@modules/colors/lib/queries/useColorsQuery'
import { colorSchema } from '@modules/colors/lib/schemas/color.schema'
import { useHydrateForm } from '@shared/composables/useHydrateForm'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'
import { applyApiErrorToForm } from '@shared/form/applyApiErrorToForm'

import type { ColorInput } from '@modules/colors/lib/schemas/color.schema'

const INITIAL: ColorInput = { code: '', name: '', hex: '#000000', isHidden: false }

export function useColorEditor() {
  const notify = useNotify()
  const route = useRoute()
  const router = useRouter()
  const { t } = useT()
  const { can } = useAuth()
  const id = computed(() => String(route.params.id ?? ''))
  const query = useColorsQuery()
  const current = computed(() => query.data.value?.find((color) => color.id === id.value))
  const notFound = computed(() => !!id.value && !!query.data.value && !current.value)
  const mutation = useSaveColorMutation(id)
  const { values, errors, setValues, setErrors, resetForm, meta } = useForm({ initialValues: INITIAL })
  const model = computed({
    get: () => values,
    set: (value: ColorInput) => {
      setValues(value)
    },
  })
  useHydrateForm(
    current,
    () => meta.value.dirty,
    (color) => {
      resetForm({ values: { code: color.code, name: color.name, hex: color.hex, isHidden: color.isHidden } })
    },
  )
  useUnsavedGuard(() => meta.value.dirty)
  async function submit() {
    if (!can('CATALOG_PRODUCT_OPTION_MANAGE') || mutation.isPending.value) return
    const parsed = colorSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('colors.invalid')])))
      return
    }
    setErrors({})
    try {
      await mutation.mutateAsync(parsed.data)
      resetForm({ values: parsed.data })
      await router.push('/colors')
    } catch (error) {
      if (isApiError(error) && error.status === 409) setErrors({ code: t('colors.codeTaken') })
      else if (!applyApiErrorToForm(error, setErrors)) notify.error(error)
    }
  }
  return { id, model, errors, query, notFound, mutation, submit, cancel: () => router.push('/colors') }
}
