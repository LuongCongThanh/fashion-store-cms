import { MutationCache, QueryCache, QueryClient } from '@tanstack/vue-query'

import type { MutationMeta, QueryMeta } from '@tanstack/vue-query'

import { isRetryable, resolveErrorDisplay, tagErrorContext, tagErrorDisplay } from '@shared/api/errors/errorPolicy'

/** Kiểu `meta` khai ở `vueQuery.d.ts`; không khai lại ở đây để hai nơi không lệch nhau. */
type ErrorMeta = Partial<MutationMeta & QueryMeta>

/** QueryClient của app — chỉ là adapter của ErrorPolicy (§O.4, ADR 0006), không tự quyết định gì. */
export function createAppQueryClient(opts: {
  /** Lỗi query/mutation cần toast (mặc định mọi lỗi API không khai báo riêng). */
  onError: (e: unknown) => void
  /** Test truyền false. */
  retry?: false
}) {
  /**
   * Chạy trước khi view thấy lỗi (hook cache chạy trước khi Vue Query cập nhật `error`): gắn thao tác và cách
   * hiển thị vào object lỗi; chỉ `toast` mới báo notifier, phần còn lại view đọc qua `useApiErrors`.
   */
  function handle(error: unknown, meta: ErrorMeta | undefined) {
    tagErrorContext(error, meta?.errorContext)
    // Cách cũ: màn hình tự `catch` (Ticket 17 bỏ dần).
    if (meta?.errorHandling === 'local' && !meta.errors) return
    const display = resolveErrorDisplay(error, meta?.errors)
    tagErrorDisplay(error, display)
    if (display.kind === 'toast') opts.onError(error)
  }

  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: opts.retry ?? ((count, e) => count < 2 && isRetryable(e)),
        staleTime: 30_000,
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        handle(error, query.meta)
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        handle(error, mutation.meta)
      },
    }),
  })
}
