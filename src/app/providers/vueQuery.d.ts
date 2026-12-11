import '@tanstack/vue-query'

import type { MessageKey } from '@i18n/i18n'
import type { ErrorRules } from '@shared/api/errors/errorPolicy'

declare module '@tanstack/vue-query' {
  interface Register {
    /**
     * `errorContext`: key i18n của thao tác, làm tiêu đề toast lỗi. `errors`: lỗi nào hiển thị riêng (ADR 0006).
     * `errorHandling: 'local'`: cách cũ (màn hình tự `catch`), chỉ còn tới khi Ticket 17 xong.
     */
    mutationMeta: { errorHandling?: 'global' | 'local'; errorContext?: MessageKey; errors?: ErrorRules<MessageKey> }
    queryMeta: { errorContext?: MessageKey; errors?: ErrorRules<MessageKey> }
  }
}
