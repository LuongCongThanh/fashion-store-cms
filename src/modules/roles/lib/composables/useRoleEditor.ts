import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useT } from '@i18n/i18n'
import { isApiError } from '@integrations/backend/errors/apiError'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useDeleteRoleMutation, useSaveRoleMutation } from '@modules/roles/lib/queries/useRoleMutations'
import { usePermissionGroupsQuery, useRoleQuery } from '@modules/roles/lib/queries/useRoleQuery'
import { roleSchema } from '@modules/roles/lib/schemas/role.schema'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useHydrateForm } from '@shared/composables/useHydrateForm'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'
import { applyApiErrorToForm } from '@shared/form/applyApiErrorToForm'

import type { RoleInput } from '@modules/roles/lib/schemas/role.schema'

export function useRoleEditor() {
  const route = useRoute()
  const router = useRouter()
  const { can } = useAuth()
  const { t } = useT()
  const notify = useNotify()
  const confirm = useConfirm()
  const id = computed(() => String(route.params.id ?? ''))
  const query = useRoleQuery(id)
  const permissions = usePermissionGroupsQuery()
  const isSystem = computed(() => query.data.value?.isSystem ?? false)
  const mutation = useSaveRoleMutation(id, isSystem)
  const removal = useDeleteRoleMutation()
  /** Vai trò `Admin` hoặc người xem không có quyền sửa: chỉ xem. */
  const readOnly = computed(() => !can('ADMINISTRATION_ROLE_MANAGE') || (query.data.value?.isReadOnly ?? false))
  const canDelete = computed(() => !!id.value && !isSystem.value && can('ADMINISTRATION_ROLE_MANAGE'))
  const { values, setValues, setErrors, errors, resetForm, meta } = useForm<RoleInput>({
    initialValues: { name: '', description: '', permissions: [] },
  })
  const model = computed({
    get: () => values,
    set: (value: RoleInput) => {
      setValues(value)
    },
  })
  useHydrateForm(
    query.data,
    () => meta.value.dirty,
    (data) => {
      resetForm({ values: { name: data.name, description: data.description ?? '', permissions: data.permissions } })
    },
  )
  useUnsavedGuard(() => meta.value.dirty && !readOnly.value)
  async function submit() {
    if (readOnly.value || mutation.isPending.value || permissions.isError.value || permissions.isPending.value) return
    const parsed = roleSchema.safeParse(values)
    if (!parsed.success) {
      setErrors({ name: t('auth.validation.required') })
      return
    }
    try {
      await mutation.mutateAsync(parsed.data)
      resetForm({ values: parsed.data })
      await router.push('/roles')
    } catch (error) {
      if (isApiError(error) && error.status === 409) setErrors({ name: t('roles.nameTaken') })
      else if (!applyApiErrorToForm(error, setErrors)) notify.error(error)
    }
  }
  async function remove() {
    if (!canDelete.value || removal.isPending.value) return
    const accepted = await confirm({
      title: t('roles.deleteTitle', { name: values.name }),
      description: t('roles.deleteDescription'),
      confirmLabel: t('common.delete'),
      color: 'error',
    })
    if (!accepted) return
    try {
      await removal.mutateAsync(id.value)
      resetForm({ values })
      await router.push('/roles')
    } catch (error) {
      notify.error(error)
    }
  }
  return {
    model,
    errors,
    query,
    permissions,
    mutation,
    removal,
    id,
    readOnly,
    nameLocked: isSystem,
    canDelete,
    submit,
    remove,
    cancel: () => router.push('/roles'),
  }
}
