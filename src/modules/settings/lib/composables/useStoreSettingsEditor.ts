import { useForm } from 'vee-validate'
import { computed } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useSaveStoreSettingsMutation, useStoreSettingsQuery } from '@modules/settings/lib/api/settings.pending-api'
import { storeSettingsSchema } from '@modules/settings/lib/schemas/settings.schema'
import { useHydrateForm } from '@shared/composables/useHydrateForm'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'

import type { StoreSettingsInput } from '@modules/settings/lib/schemas/settings.schema'
export function useStoreSettingsEditor() {
  const { can } = useAuth()
  const { t } = useT()
  const notify = useNotify()
  const query = useStoreSettingsQuery()
  const mutation = useSaveStoreSettingsMutation()
  const initial: StoreSettingsInput = {
    name: '',
    description: '',
    contactEmail: '',
    phone: '',
    address: '',
  }
  const { values, setValues, setErrors, errors, resetForm, meta } = useForm({
    initialValues: initial,
  })
  const model = computed({
    get: () => values,
    set: (value: StoreSettingsInput) => {
      setValues(value)
    },
  })
  useHydrateForm(
    query.data,
    () => meta.value.dirty,
    (data) => {
      resetForm({ values: data })
    },
  )
  useUnsavedGuard(() => meta.value.dirty)
  function submit() {
    if (!can('settings:write') || mutation.isPending.value) return
    const parsed = storeSettingsSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('auth.validation.required')])),
      )
      return
    }
    mutation.mutate(parsed.data, {
      onSuccess: () => {
        resetForm({ values: parsed.data })
        notify.success('common.saved')
      },
    })
  }

  return {
    model,
    errors,
    query,
    mutation,
    submit,
    canWrite: computed(() => can('settings:write')),
    cancel: () => {
      resetForm()
    },
  }
}
