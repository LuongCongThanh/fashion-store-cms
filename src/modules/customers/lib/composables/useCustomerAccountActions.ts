import { computed, ref, watch } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import {
  useCustomerLockMutation,
  useCustomerQuery,
  useCustomerUnlockMutation,
} from '@modules/customers/lib/queries/useCustomersQuery'
import { useConfirm } from '@shared/components/confirm/useConfirm'
import { useApiErrors } from '@shared/composables/useApiErrors'
import { useNotify } from '@shared/composables/useNotify'

import type { CustomerStatus } from '@modules/customers/lib/api/customers.api'

/**
 * Thao tác Backend cho phép theo Trạng thái Tài khoản (US-1302): khoá khi Chờ kích hoạt hoặc Hoạt động, mở khoá
 * khi Vô hiệu hoá. Trạng thái khác (VD Đã ẩn danh khi Backend bổ sung) không có thao tác nào (AC6).
 */
export function accountActionFor(status: CustomerStatus | (string & {})): 'lock' | 'unlock' | null {
  if (status === 'PENDING' || status === 'ACTIVE') return 'lock'
  if (status === 'DISABLED') return 'unlock'
  return null
}

/** Chi tiết Khách hàng và nút Khoá / Mở khoá; nút chỉ có khi có quyền `ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE`. */
export function useCustomerAccountActions(id: MaybeRefOrGetter<string>) {
  const { t } = useT()
  const { can } = useAuth()
  const notify = useNotify()
  const confirm = useConfirm()
  const query = useCustomerQuery(id)
  const lock = useCustomerLockMutation(id)
  const unlock = useCustomerUnlockMutation(id)
  const lockErrors = useApiErrors(lock)

  const customer = computed(() => query.data.value)
  const displayName = computed(() => customer.value?.name ?? customer.value?.email ?? '')
  const action = computed(() =>
    customer.value && can('ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE') ? accountActionFor(customer.value.status) : null,
  )

  const lockOpen = ref(false)
  // Trạng thái đổi ở nơi khác (409 rồi tải lại chi tiết) thì hộp khoá không còn hợp lệ: đóng lại.
  watch(action, (next) => {
    if (next !== 'lock') lockOpen.value = false
  })

  function openLock() {
    lock.reset()
    lockOpen.value = true
  }

  function submitLock(reason: string) {
    if (lock.isPending.value) return
    lock.mutate(reason, {
      onSuccess: () => {
        lockOpen.value = false
        notify.success('customers.locked')
      },
    })
  }

  async function submitUnlock() {
    if (unlock.isPending.value || !customer.value) return
    const confirmed = await confirm({
      title: t('customers.unlockTitle', { name: displayName.value }),
      description: t('customers.unlockDescription'),
      confirmLabel: t('customers.unlock'),
    })
    if (!confirmed) return
    unlock.mutate(undefined, {
      onSuccess: () => {
        notify.success('customers.unlocked')
      },
    })
  }

  return {
    query,
    customer,
    displayName,
    action,
    lock,
    unlock,
    lockOpen,
    lockReasonError: computed(() => lockErrors.fieldErrors.value.reason),
    openLock,
    closeLock: () => {
      lockOpen.value = false
    },
    submitLock,
    submitUnlock,
  }
}
