import { z } from 'zod'

import type { MessageKey } from '@i18n/i18n'

type Translate = (key: MessageKey, named?: Record<string, unknown>) => string

/** Độ dài tối đa của lý do khoá, cùng giới hạn với Backend (`DisableCustomerDto`). */
export const LOCK_REASON_MAX = 500

/** Khoá Tài khoản Khách hàng bắt buộc lý do (US-1302 AC1); Backend cũng trim rồi kiểm lại. */
export const customerLockSchema = (t: Translate) =>
  z.object({
    reason: z
      .string()
      .trim()
      .min(1, t('customers.reasonRequired'))
      .max(LOCK_REASON_MAX, t('customers.reasonTooLong', { max: LOCK_REASON_MAX })),
  })
export type CustomerLockInput = z.infer<ReturnType<typeof customerLockSchema>>
