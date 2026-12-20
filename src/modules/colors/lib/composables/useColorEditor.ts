import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useSaveColorMutation } from '@modules/colors/lib/queries/useColorMutations'
import { useColorsQuery } from '@modules/colors/lib/queries/useColorsQuery'
import { colorSchema } from '@modules/colors/lib/schemas/color.schema'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useHydrateForm } from '@shared/composables/useHydrateForm'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'

import type { ColorInput } from '@modules/colors/lib/schemas/color.schema'

const INITIAL: ColorInput = { code: '', name: '', hex: '#000000', isHidden: false }

export function useColorEditor() {
  const route = useRoute()
  const router = useRouter()
  const { t } = useT()
  const { can } = useAuth()
  const id = computed(() => String(route.params.id ?? ''))
  const query = useColorsQuery()
  const current = computed(() => query.data.value?.find((color) => color.id === id.value))
  const notFound = computed(() => !!id.value && !!query.data.value && !current.value)
  const mutation = useSaveColorMutation(id)
  const { values, errors: formErrors, setValues, setErrors, resetForm, meta } = useForm({ initialValues: INITIAL })
  const apiErrors = useApiErrors(mutation)
  const errors = computed(() => ({ ...formErrors.value, ...apiErrors.fieldErrors.value }))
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
  function submit() {
    if (!can('CATALOG_PRODUCT_OPTION_MANAGE') || mutation.isPending.value) return
    const parsed = colorSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('colors.invalid')])))
      return
    }
    setErrors({})
    mutation.mutate(parsed.data, {
      onSuccess: () => {
        resetForm({ values: parsed.data })
        void router.push('/colors')
      },
    })
  }
  return { id, model, errors, query, notFound, mutation, submit, cancel: () => router.push('/colors') }
}
