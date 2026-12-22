import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useCreateInternalAccountMutation } from '@modules/accounts/lib/queries/useInternalAccountsQuery'
import { createInternalAccountSchema } from '@modules/accounts/lib/schemas/internalAccount.schema'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'

import type { CreateInternalAccountInput } from '@modules/accounts/lib/schemas/internalAccount.schema'

/** Mời Quản lý shop bằng email; thành công thì về danh sách và báo đã gửi Lời mời. */
export function useInternalAccountCreate() {
  const router = useRouter()
  const { t } = useT()
  const notify = useNotify()
  const mutation = useCreateInternalAccountMutation()
  const apiErrors = useApiErrors(mutation)
  const {
    values,
    setValues,
    setErrors,
    errors: validationErrors,
    resetForm,
    meta,
  } = useForm<CreateInternalAccountInput>({
    initialValues: { email: '' },
  })
  const errors = computed(() => ({ ...apiErrors.fieldErrors.value, ...validationErrors.value }))
  const model = computed({
    get: () => values,
    set: (value: CreateInternalAccountInput) => {
      setValues(value)
    },
  })
  useUnsavedGuard(() => meta.value.dirty)
  function submit() {
    if (mutation.isPending.value) return
    const parsed = createInternalAccountSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join('.'), t('auth.validation.required')])),
      )
      return
    }
    setErrors({})
    mutation.mutate(parsed.data, {
      onSuccess: () => {
        resetForm({ values: parsed.data })
        notify.success('internalAccounts.invitationSent')
        void router.push('/internal-accounts')
      },
    })
  }
  return { model, errors, mutation, submit, cancel: () => router.push('/internal-accounts') }
}
