import { inject } from 'vue'

import type { InjectionKey } from 'vue'

import { errorContextOf, isSilent, messageKeyOf } from '@shared/api/errors/errorPolicy'

import type { MessageKey } from '@i18n/i18n'

/** Hiển thị toast; key lỗi lấy từ ErrorPolicy.messageKeyOf (§O.4). */
export interface Notifier {
  success(key: MessageKey): void
  /**
   * Toast lỗi: tiêu đề là thao tác gắn với lỗi (`meta.errorContext`), mô tả là lý do theo mã lỗi.
   * Lỗi chưa gắn thao tác chỉ hiện lý do. Mỗi object lỗi chỉ hiện một lần: một lần gọi API, một thông báo.
   */
  error(e: unknown): void
  /** Toast không tự tắt, có một nút hành động (VD "Đã có phiên bản mới" + Tải lại). */
  prompt(key: MessageKey, action: { label: MessageKey; onClick: () => void }): void
}

interface ToastInput {
  color: 'error' | 'info' | 'success'
  title: string
  description?: string
  duration?: number
  actions?: { label: string; onClick: () => void }[]
}

export interface NotifierDeps {
  /** Đích hiển thị — `useToast()` của Nuxt UI ở prod, fake trong test. */
  toast: { add(toast: ToastInput): unknown }
  /** Dịch key i18n. */
  t: (key: string) => string
  /** Key i18n có tồn tại không. */
  te: (key: string) => boolean
}

export function createNotifier(deps: NotifierDeps): Notifier {
  // Cùng một lỗi có thể tới notifier hai lần (hook global rồi view, hoặc query lồng nhau): chỉ hiện lần đầu.
  const shown = new WeakSet()
  return {
    success(key) {
      deps.toast.add({ color: 'success', title: deps.t(key) })
    },
    prompt(key, action) {
      deps.toast.add({
        color: 'info',
        title: deps.t(key),
        duration: 0,
        actions: [{ label: deps.t(action.label), onClick: action.onClick }],
      })
    },
    error(e) {
      if (isSilent(e)) return
      if (typeof e === 'object' && e !== null) {
        if (shown.has(e)) return
        shown.add(e)
      }
      const reason = deps.t(messageKeyOf(e, deps.te))
      const context = errorContextOf(e)
      deps.toast.add(
        context ? { color: 'error', title: deps.t(context), description: reason } : { color: 'error', title: reason },
      )
    },
  }
}

export const NOTIFIER_KEY: InjectionKey<Notifier> = Symbol('Notifier')

/** Notifier dùng chung của app (provide bởi createAppRuntime). */
export function useNotify(): Notifier {
  const notifier = inject(NOTIFIER_KEY)
  if (!notifier) throw new Error('useNotify() cần createAppRuntime().plugin đã được cài.')
  return notifier
}
