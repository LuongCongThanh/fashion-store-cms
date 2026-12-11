import { computed } from 'vue'

import type { Ref } from 'vue'

import { useT } from '@i18n/i18n'
import { errorDisplayOf } from '@shared/api/errors/errorPolicy'

import type { MessageKey } from '@i18n/i18n'

/**
 * Lỗi của một mutation để view HIỂN THỊ (ADR 0006): đọc cách hiển thị policy đã quyết định, không tự quyết.
 * Dẫn xuất từ `mutation.error`, nên tự xoá khi gửi lại. Lỗi toast/silent không có gì ở đây.
 */
export function useApiErrors(source: { error: Readonly<Ref<unknown>> }) {
  const { t } = useT()
  const display = computed(() => errorDisplayOf(source.error.value))

  /** Lỗi API theo field (thông điệp đã dịch, hoặc thông điệp Backend trả theo field). */
  const fieldErrors = computed<Record<string, string>>(() => {
    const d = display.value
    if (d?.kind === 'field') return { [d.field]: t(d.message as MessageKey) }
    if (d?.kind === 'fields') return d.fields
    return {}
  })
  /** Thông báo chung của form (đã dịch). */
  const formError = computed(() =>
    display.value?.kind === 'form' ? t(display.value.message as MessageKey) : undefined,
  )
  /** Trạng thái màn hình khai báo cho lỗi này (VD `linkRejected`). */
  const state = computed(() => (display.value?.kind === 'state' ? display.value.state : undefined))

  return { fieldErrors, formError, state }
}
