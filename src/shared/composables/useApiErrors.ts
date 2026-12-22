import { computed } from 'vue'

import type { Ref } from 'vue'

import { useT } from '@i18n/i18n'
import { errorDisplayOf } from '@shared/api/errors/errorPolicy'

import type { MessageKey } from '@i18n/i18n'

/**
 * Trạng thái màn hình (`{ state }`) policy đã gắn cho một lỗi, khi lỗi không đến từ một `mutation.error` duy nhất:
 * VD mỗi lần upload là một mutation riêng đọc qua `useMutationState`. Lỗi không khai báo `state` → `undefined`.
 */
export function apiErrorState(error: unknown): string | undefined {
  const display = errorDisplayOf(error)
  return display?.kind === 'state' ? display.state : undefined
}

/**
 * Lỗi của một mutation để view HIỂN THỊ (ADR 0006): đọc cách hiển thị policy đã quyết định, không tự quyết.
 * Dẫn xuất từ `mutation.error`, nên tự xoá khi gửi lại. Lỗi toast/silent không có gì ở đây.
 * Chỉ dành cho mutation: query không khai `errors` (`vueQuery.d.ts`), lỗi query hiện qua toast + `ErrorState`.
 */
export function useApiErrors(source: { error: Readonly<Ref<unknown>> }) {
  const { t } = useT()
  const display = computed(() => errorDisplayOf(source.error.value))

  /** Lỗi API gắn vào field do query/mutation khai báo (thông điệp đã dịch). */
  const fieldErrors = computed<Record<string, string>>(() => {
    const d = display.value
    return d?.kind === 'field' ? { [d.field]: t(d.message as MessageKey) } : {}
  })
  /** Thông báo chung của form (đã dịch). */
  const formError = computed(() =>
    display.value?.kind === 'form' ? t(display.value.message as MessageKey) : undefined,
  )
  /** Trạng thái màn hình khai báo cho lỗi này (VD `linkRejected`). */
  const state = computed(() => (display.value?.kind === 'state' ? display.value.state : undefined))

  return { fieldErrors, formError, state }
}
