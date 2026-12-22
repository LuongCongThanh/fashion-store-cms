import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { Ref } from 'vue'

import { useT } from '@i18n/i18n'
import {
  useInternalAccountQuery,
  useResendInvitationMutation,
  useSetInternalAccountStatusMutation,
  useUpdateInternalAccountMutation,
} from '@modules/accounts/lib/queries/useInternalAccountsQuery'
import { updateInternalAccountSchema } from '@modules/accounts/lib/schemas/internalAccount.schema'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useNotify } from '@shared/composables/useNotify'
import { useUnsavedGuard } from '@shared/composables/useUnsavedGuard'

import type { UpdateInternalAccountInput } from '@modules/accounts/lib/schemas/internalAccount.schema'

/** Field của schema -> ô trên form (ô họ tên tên là `name`) và lỗi hiện dưới ô đó. */
const FIELD_ERRORS = {
  fullName: { field: 'name', message: 'auth.validation.required' },
  email: { field: 'email', message: 'auth.validation.emailInvalid' },
} as const

/**
 * Trang sửa Tài khoản nội bộ: sửa họ tên và email (nút Lưu), gửi lại Lời mời, bật/tắt tài khoản.
 * Vai trò cố định là Quản lý shop; Backend quyết định trạng thái sau mỗi thao tác (US-1001).
 */
export function useInternalAccountEditor() {
  const route = useRoute()
  const router = useRouter()
  const { can } = useAuth()
  const { t } = useT()
  const notify = useNotify()
  const confirm = useConfirm()
  const id = computed(() => String(route.params.id ?? ''))
  const query = useInternalAccountQuery(id)
  const update = useUpdateInternalAccountMutation(id)
  const resend = useResendInvitationMutation(id)
  const status = useSetInternalAccountStatusMutation(id)
  const apiErrors = useApiErrors(update)
  const canWrite = computed(() => can('ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE'))

  const name = ref('')
  const email = ref('')
  // Refetch nền không ghi đè ô đang sửa: chỉ nhận giá trị mới khi ô vẫn giữ giá trị server trước đó (gate draft dirty, Q12).
  function syncDraft(draft: Ref<string>, server: () => string | undefined) {
    watch(
      server,
      (value, previous) => {
        if (value === undefined) return
        if (previous === undefined || draft.value === previous) draft.value = value
      },
      { immediate: true },
    )
  }
  syncDraft(name, () => (query.data.value ? (query.data.value.name ?? '') : undefined))
  syncDraft(email, () => query.data.value?.email)

  const nameDirty = computed(() => !!query.data.value && name.value.trim() !== (query.data.value.name ?? ''))
  const emailDirty = computed(() => !!query.data.value && email.value.trim() !== query.data.value.email)
  const dirty = computed(() => nameDirty.value || emailDirty.value)
  useUnsavedGuard(() => dirty.value)

  const validationErrors = ref<Record<string, string | undefined>>({})
  const errors = computed(() => ({ ...apiErrors.fieldErrors.value, ...validationErrors.value }))

  async function save() {
    const account = query.data.value
    if (!canWrite.value || !account || !dirty.value || update.isPending.value) return
    const changes: UpdateInternalAccountInput = {}
    if (nameDirty.value) changes.fullName = name.value
    if (emailDirty.value) changes.email = email.value.trim()
    const parsed = updateInternalAccountSchema.safeParse(changes)
    if (!parsed.success) {
      validationErrors.value = Object.fromEntries(
        parsed.error.issues.map((issue) => {
          const { field, message } = FIELD_ERRORS[issue.path[0] === 'fullName' ? 'fullName' : 'email']
          return [field, t(message)]
        }),
      )
      return
    }
    validationErrors.value = {}
    const newEmail = parsed.data.email
    // Đổi email đăng xuất người đó, xoá mật khẩu và gửi Lời mời mới (Vô hiệu hoá thì không gửi): hỏi trước (US-1001 AC5).
    if (
      newEmail !== undefined &&
      !(await confirm({
        title: t('internalAccounts.changeEmail.title', { email: newEmail }),
        description: t(
          account.status === 'DISABLED'
            ? 'internalAccounts.changeEmail.descriptionDisabled'
            : 'internalAccounts.changeEmail.description',
        ),
        confirmLabel: t('internalAccounts.changeEmail.confirm'),
      }))
    )
      return
    update.mutate(parsed.data, {
      onSuccess: (saved) => {
        notify.success(
          newEmail !== undefined && saved.status !== 'DISABLED' ? 'internalAccounts.emailChanged' : 'common.saved',
        )
      },
    })
  }

  function resendInvitation() {
    if (!canWrite.value || query.data.value?.status !== 'PENDING' || resend.isPending.value) return
    resend.mutate(undefined, {
      onSuccess: () => {
        notify.success('internalAccounts.invitationResent')
      },
    })
  }

  async function setStatus(next: 'ACTIVE' | 'DISABLED') {
    const account = query.data.value
    if (!canWrite.value || !account || status.isPending.value) return
    const label = account.name ?? account.email
    const confirmed = await confirm(
      next === 'DISABLED'
        ? {
            title: t('internalAccounts.disableTitle', { name: label }),
            description: t('internalAccounts.disableDescription'),
            confirmLabel: t('internalAccounts.disable'),
            color: 'error',
          }
        : {
            title: t('internalAccounts.enableTitle', { name: label }),
            description: t('internalAccounts.enableDescription'),
            confirmLabel: t('internalAccounts.enable'),
          },
    )
    if (!confirmed) return
    status.mutate(next, {
      onSuccess: (saved) => {
        if (next !== 'ACTIVE') return
        // Chưa có mật khẩu thì Backend trả Chờ kích hoạt và không tự gửi Lời mời (US-1001 AC6).
        notify.success(
          saved.status === 'PENDING' ? 'internalAccounts.enabledNeedsInvitation' : 'internalAccounts.enabled',
        )
      },
    })
  }

  return {
    id,
    query,
    canWrite,
    name,
    email,
    errors,
    dirty,
    update,
    resend,
    status,
    save,
    resendInvitation,
    setStatus,
    back: () => router.push('/internal-accounts'),
  }
}
